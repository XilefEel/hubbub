package hooks_test

import (
	"net/http"
	"testing"

	p "hubbub/backend/permissions"
	"hubbub/backend/testutils"
)

func TestOwnerCanManageChannel(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	serverID, _ := env.MakeServer(alice)

	created := env.Must(
		alice,
		http.MethodPost,
		testutils.ChannelsURL,
		map[string]any{
			"name":   "Alice's Channel",
			"server": serverID,
			"type":   "text",
		})
	if created["name"] != "Alice's Channel" {
		t.Errorf("created name = %v", created["name"])
	}

	id, _ := created["id"].(string)
	channelURL := testutils.ChannelsURL + "/" + id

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

	channelURL := testutils.ChannelsURL + "/" + channelID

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

func TestOnlyChannelManagersCanChangeChannels(t *testing.T) {
	env := testutils.NewEnv(t)
	_, bob, serverID, channelID := env.MakeServerWithMember()
	outsider := env.MakeUser("outsider")
	url := testutils.ChannelsURL + "/" + channelID

	create := map[string]any{
		"name":   "new",
		"server": serverID,
		"type":   "text",
	}
	rename := map[string]any{"name": "renamed"}

	for _, u := range []*testutils.User{bob, outsider} {
		env.Expect(
			http.StatusForbidden,
			u,
			http.MethodPost,
			testutils.ChannelsURL,
			create,
		)
		env.Expect(
			http.StatusForbidden,
			u,
			http.MethodPatch,
			url,
			rename,
		)
		env.Expect(
			http.StatusForbidden,
			u,
			http.MethodDelete,
			url,
			nil,
		)
	}

	env.GrantPerms(serverID, bob, p.ManageChannels)
	env.Must(bob, http.MethodPost, testutils.ChannelsURL, create)
	env.Must(bob, http.MethodPatch, url, rename)
	env.Must(bob, http.MethodDelete, url, nil)
}
