package hooks_test

import (
	"net/http"
	"net/url"
	"testing"

	"hubbub/backend/testutils"
)

const messagesURL = "/api/collections/messages/records"

func sendMessage(env *testutils.Env, u *testutils.User, channelID, content string) string {
	env.T.Helper()

	message := env.Must(
		u,
		http.MethodPost,
		messagesURL,
		map[string]any{
			"channel": channelID,
			"user":    u.ID,
			"content": content,
		},
	)
	id, _ := message["id"].(string)

	return id
}

func countMessages(env *testutils.Env, u *testutils.User, channelID string) int {
	env.T.Helper()

	filter := `channel = "` + channelID + `"`
	data := env.Must(
		u,
		http.MethodGet,
		messagesURL+"?filter="+url.QueryEscape(filter),
		nil,
	)
	items, _ := data["items"].([]any)

	return len(items)
}

func TestMemberCannotPostAsSomeoneElse(t *testing.T) {
	env := testutils.NewEnv(t)
	alice, bob, _, channelID := env.MakeServerWithMember()

	env.Expect(
		http.StatusBadRequest,
		bob,
		http.MethodPost,
		messagesURL,
		map[string]any{
			"channel": channelID,
			"user":    alice.ID,
			"content": "I should not be able to post this as Alice",
		},
	)
}

func TestAuthorCannotMoveMessage(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	serverID, generalID := env.MakeServer(alice)

	other := env.Must(
		alice,
		http.MethodPost,
		channelsURL,
		map[string]any{
			"name":   "channel-2",
			"server": serverID,
			"type":   "text",
		},
	)
	messageURL := messagesURL + "/" + sendMessage(env, alice, generalID, "In general")

	env.Expect(
		http.StatusNotFound,
		alice,
		http.MethodPatch,
		messageURL,
		map[string]any{"channel": other["id"]},
	)

	message := env.Must(alice, http.MethodGet, messageURL, nil)
	if message["channel"] != generalID {
		t.Errorf("channel = %v, want %v", message["channel"], generalID)
	}
}

func TestMemberCannotEditOthersMessage(t *testing.T) {
	env := testutils.NewEnv(t)
	alice, bob, _, channelID := env.MakeServerWithMember()
	messageURL := messagesURL + "/" + sendMessage(env, alice, channelID, "Alice's message")

	env.Expect(
		http.StatusNotFound,
		bob,
		http.MethodPatch,
		messageURL,
		map[string]any{"content": "Bob edits Alice's message"},
	)

	message := env.Must(alice, http.MethodGet, messageURL, nil)
	if message["content"] != "Alice's message" {
		t.Errorf("content = %v", message["content"])
	}
}

func TestNonMemberCannotReadMessages(t *testing.T) {
	env := testutils.NewEnv(t)

	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	_, channelID := env.MakeServer(alice)

	sendMessage(env, alice, channelID, "secret message")

	if n := countMessages(env, bob, channelID); n != 0 {
		t.Errorf("bob sees %d messages, want 0", n)
	}
	if n := countMessages(env, alice, channelID); n != 1 {
		t.Errorf("alice sees %d messages, want 1", n)
	}
}
