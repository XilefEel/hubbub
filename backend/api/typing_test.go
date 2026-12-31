package api_test

import (
	"net/http"
	"testing"

	"hubbub/backend/testutils"
)

func sendTyping(env *testutils.Env, u *testutils.User, path string) {
	env.T.Helper()
	if data := env.Must(u, http.MethodPost, path, nil); len(data) != 0 {
		env.T.Errorf("response = %v, want empty", data)
	}
}

func TestLoggedOutUserCannotSendChannelTyping(t *testing.T) {
	env := testutils.NewEnv(t)

	env.Expect(
		http.StatusUnauthorized,
		nil,
		http.MethodPost,
		testutils.ChannelTypingURL("missing-channel"),
		nil,
	)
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
		testutils.ChannelTypingURL(channelID),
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
		testutils.ChannelTypingURL("missing-channel"),
		nil,
	)
}

func TestCannotSendTypingToVoiceChannel(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	serverID, _ := env.MakeServer(alice)
	voiceID := env.MakeChannel(alice, serverID, "voice-channel", "voice")

	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPost,
		testutils.ChannelTypingURL(voiceID),
		nil,
	)
}

func TestMemberCanSendChannelTyping(t *testing.T) {
	env := testutils.NewEnv(t)
	_, bob, _, channelID := env.MakeServerWithMember()

	sendTyping(env, bob, testutils.ChannelTypingURL(channelID))
}

func TestLoggedOutUserCannotSendConversationTyping(t *testing.T) {
	env := testutils.NewEnv(t)
	env.Expect(
		http.StatusUnauthorized,
		nil,
		http.MethodPost,
		testutils.ConversationTypingURL("missing-conversation"), nil,
	)
}

func TestConversationMemberCanSendTyping(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	env.MakeFriends(alice, bob)

	conversationID := env.OpenDm(alice, bob)
	sendTyping(env, bob, testutils.ConversationTypingURL(conversationID))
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
		testutils.ConversationTypingURL(conversationID), nil,
	)
}
