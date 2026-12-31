package hooks_test

import (
	"net/http"
	"net/url"
	"testing"

	"hubbub/backend/testutils"
)

const participantsURL = "/api/collections/voice_participants/records"

func countParticipants(env *testutils.Env, u *testutils.User, channelID string) int {
	env.T.Helper()

	filter := `channel = "` + channelID + `"`
	data := env.Must(
		u,
		http.MethodGet,
		participantsURL+"?filter="+url.QueryEscape(filter),
		nil,
	)
	items, _ := data["items"].([]any)

	return len(items)
}

func TestNonMemberCannotJoinVoiceChannel(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	serverID, _ := env.MakeServer(alice)

	voice := env.Must(
		alice,
		http.MethodPost,
		channelsURL,
		map[string]any{
			"name":   "voice-channel",
			"server": serverID,
			"type":   "voice",
		},
	)
	voiceID, _ := voice["id"].(string)

	env.Expect(
		http.StatusBadRequest,
		bob,
		http.MethodPost,
		participantsURL,
		map[string]any{"channel": voiceID, "user": bob.ID},
	)
	if n := countParticipants(env, alice, voiceID); n != 0 {
		t.Errorf("participants = %d, want 0", n)
	}

	env.Must(
		alice,
		http.MethodPost,
		participantsURL,
		map[string]any{"channel": voiceID, "user": alice.ID},
	)
	if n := countParticipants(env, alice, voiceID); n != 1 {
		t.Errorf("participants = %d, want 1", n)
	}
}
