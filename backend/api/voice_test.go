package api_test

import (
	"net/http"
	"testing"

	"hubbub/backend/testutils"
)

func wantToken(env *testutils.Env, u *testutils.User, scope, id string) {
	env.T.Helper()

	data := env.Must(
		u,
		http.MethodPost,
		testutils.VoiceTokenURL,
		map[string]any{"type": scope, "id": id},
	)
	if token, _ := data["token"].(string); token == "" {
		env.T.Errorf("no token in response: %v", data)
	}

	if data["url"] != "ws://localhost:7881" {
		env.T.Errorf("url = %v", data["url"])
	}
}

func wantTokenError(env *testutils.Env, status int, u *testutils.User, scope, id string) {
	env.T.Helper()
	env.Expect(
		status,
		u,
		http.MethodPost, testutils.VoiceTokenURL,
		map[string]any{"type": scope, "id": id},
	)
}

func TestLoggedOutUserCannotRequestToken(t *testing.T) {
	env := testutils.NewEnv(t)

	wantTokenError(env, http.StatusUnauthorized, nil, "channel", "missing-channel")
}

func TestOwnerCanRequestChannelToken(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	serverID, _ := env.MakeServer(alice)

	wantToken(
		env,
		alice,
		"channel",
		env.MakeChannel(alice, serverID, "voice-channel", "voice"),
	)
}

func TestMemberCanRequestChannelToken(t *testing.T) {
	env := testutils.NewEnv(t)
	alice, bob, serverID, _ := env.MakeServerWithMember()

	wantToken(
		env,
		bob,
		"channel",
		env.MakeChannel(alice, serverID, "voice-channel", "voice"),
	)
}

func TestNonMemberCannotRequestChannelToken(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	serverID, _ := env.MakeServer(alice)
	voiceID := env.MakeChannel(alice, serverID, "voice-channel", "voice")

	wantTokenError(env, http.StatusForbidden, bob, "channel", voiceID)
}

func TestCannotRequestTokenForTextChannel(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	_, channelID := env.MakeServer(alice)

	wantTokenError(env, http.StatusBadRequest, alice, "channel", channelID)
}

func TestCannotRequestTokenWithBadInput(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	wantTokenError(env, http.StatusBadRequest, alice, "unknown", "some-id")
	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPost,
		testutils.VoiceTokenURL,
		map[string]any{"type": "channel"},
	)
}

func TestCannotRequestTokenForMissingChannel(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	wantTokenError(env, http.StatusNotFound, alice, "channel", "missing-channel")
}

func TestConversationMemberCanRequestToken(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	env.MakeFriends(alice, bob)

	wantToken(env, bob, "conversation", env.OpenDm(alice, bob))
}

func TestNonMemberCannotRequestConversationToken(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	carol := env.MakeUser("carol")
	env.MakeFriends(alice, bob)
	id := env.OpenDm(alice, bob)

	wantTokenError(env, http.StatusForbidden, carol, "conversation", id)
}

func TestCannotRequestTokenForMissingConversation(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	wantTokenError(env, http.StatusForbidden, alice, "conversation", "missing-conversation")
}
