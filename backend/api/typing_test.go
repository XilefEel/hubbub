package api_test

import (
	"net/http"
	"testing"

	"hubbub/backend/testutils"
)

func channelTypingURL(channelID string) string {
	return "/api/channels/" + channelID + "/typing"
}

func conversationTypingURL(conversationID string) string {
	return "/api/conversations/" + conversationID + "/typing"
}

func sendTyping(env *testutils.Env, u *testutils.User, path string) {
	env.T.Helper()
	if data := env.Must(u, http.MethodPost, path, nil); len(data) != 0 {
		env.T.Errorf("response = %v, want empty", data)
	}
}

func TestLoggedOutUserCannotSendChannelTyping(t *testing.T) {
	env := testutils.NewEnv(t)

	env.Expect(http.StatusUnauthorized, nil, http.MethodPost,
		channelTypingURL("missing-channel"), nil)
}

func TestNonMemberCannotSendChannelTyping(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	_, channelID := env.MakeServer(alice)

	env.Expect(
		http.StatusForbidden,
		bob,
		http.MethodPost,
		channelTypingURL(channelID),
		nil,
	)
}

func TestCannotSendTypingToMissingChannel(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	env.Expect(
		http.StatusNotFound,
		alice,
		http.MethodPost,
		channelTypingURL("missing-channel"),
		nil,
	)
}

func TestCannotSendTypingToVoiceChannel(t *testing.T) {
	env := testutils.NewEnv(t)

	alice := env.MakeUser("alice")
	serverID, _ := env.MakeServer(alice)
	voice := env.Must(
		alice, http.MethodPost,
		"/api/collections/channels/records",
		map[string]any{
			"name":   "voice-channel",
			"server": serverID,
			"type":   "voice",
		},
	)
	voiceID, _ := voice["id"].(string)

	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPost,
		channelTypingURL(voiceID),
		nil,
	)
}

func TestMemberCanSendChannelTyping(t *testing.T) {
	env := testutils.NewEnv(t)
	_, bob, _, channelID := env.MakeServerWithMember()

	sendTyping(env, bob, channelTypingURL(channelID))
}

func TestLoggedOutUserCannotSendConversationTyping(t *testing.T) {
	env := testutils.NewEnv(t)

	env.Expect(
		http.StatusUnauthorized,
		nil,
		http.MethodPost,
		conversationTypingURL("missing-conversation"), nil,
	)
}

func TestConversationMemberCanSendTyping(t *testing.T) {
	env := testutils.NewEnv(t)

	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	env.MakeFriends(alice, bob)

	conversationID := env.OpenDm(alice, bob)
	sendTyping(env, bob, conversationTypingURL(conversationID))
}

func TestNonMemberCannotSendConversationTyping(t *testing.T) {
	env := testutils.NewEnv(t)

	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	carol := env.MakeUser("carol")

	env.MakeFriends(alice, bob)
	conversationID := env.OpenDm(alice, bob)

	env.Expect(
		http.StatusForbidden,
		carol,
		http.MethodPost,
		conversationTypingURL(conversationID), nil,
	)
}
