package hooks_test

import (
	"net/http"
	"testing"

	"hubbub/backend/testutils"
)

const channelsURL = "/api/collections/channels/records"

func TestOwnerCanManageChannel(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	serverID, _ := env.MakeServer(alice)

	created := env.Must(
		alice,
		http.MethodPost,
		channelsURL,
		map[string]any{
			"name":   "Alice's Channel",
			"server": serverID,
			"type":   "text",
		})
	if created["name"] != "Alice's Channel" {
		t.Errorf("created name = %v", created["name"])
	}

	id, _ := created["id"].(string)
	channelURL := channelsURL + "/" + id

	updated := env.Must(
		alice,
		http.MethodPatch,
		channelURL,
		map[string]any{"name": "Renamed"},
	)
	if updated["name"] != "Renamed" {
		t.Errorf("updated name = %v", updated["name"])
	}

	env.Must(alice, http.MethodDelete, channelURL, nil)
	env.Expect(http.StatusNotFound, alice, http.MethodGet, channelURL, nil)
}

func TestOwnerCannotMoveChannel(t *testing.T) {
	env := testutils.NewEnv(t)

	alice := env.MakeUser("alice")
	serverID, channelID := env.MakeServer(alice)
	otherID, _ := env.MakeServer(alice)
	channelURL := channelsURL + "/" + channelID

	env.Expect(
		http.StatusNotFound,
		alice,
		http.MethodPatch,
		channelURL,
		map[string]any{"server": otherID},
	)

	channel := env.Must(alice, http.MethodGet, channelURL, nil)
	if channel["server"] != serverID {
		t.Errorf("server = %v, want %v", channel["server"], serverID)
	}
}
