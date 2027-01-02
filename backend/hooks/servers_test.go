package hooks_test

import (
	"net/http"
	"regexp"
	"testing"

	p "hubbub/backend/permissions"
	"hubbub/backend/testutils"
)

func TestLoggedOutUserCannotCreateServer(t *testing.T) {
	env := testutils.NewEnv(t)

	env.Expect(
		http.StatusBadRequest,
		nil,
		http.MethodPost,
		testutils.ServersURL,
		map[string]any{"name": "My Server"},
	)
}

func TestLoggedInUserCanCreateServer(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	server := env.Must(
		alice,
		http.MethodPost,
		testutils.ServersURL,
		map[string]any{"name": "Alice's Server"},
	)

	if server["name"] != "Alice's Server" {
		t.Errorf("name = %v", server["name"])
	}
	if server["owner"] != alice.ID {
		t.Errorf("owner = %v, want %v", server["owner"], alice.ID)
	}
	code, _ := server["inviteCode"].(string)
	if !regexp.MustCompile(`^[a-z0-9]{8}$`).MatchString(code) {
		t.Errorf("inviteCode = %q", code)
	}
}

func TestCannotSendOwnerOrInviteCode(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPost,
		testutils.ServersURL,
		map[string]any{
			"name":       "Evil",
			"owner":      bob.ID,
			"inviteCode": "hacked00",
		},
	)
}

func TestServersGetDistinctInviteCodes(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	a := env.Must(
		alice,
		http.MethodPost,
		testutils.ServersURL,
		map[string]any{"name": "A"},
	)
	b := env.Must(
		alice,
		http.MethodPost,
		testutils.ServersURL,
		map[string]any{"name": "B"},
	)

	if a["inviteCode"] == b["inviteCode"] {
		t.Errorf("both servers got invite code %v", a["inviteCode"])
	}
}

func TestNonMemberCannotViewServer(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	serverID, _ := env.MakeServer(alice)

	env.Expect(
		http.StatusNotFound,
		bob,
		http.MethodGet,
		testutils.ServersURL+"/"+serverID,
		nil,
	)
}

func TestNonMemberCannotPost(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	_, channelID := env.MakeServer(alice)

	env.Expect(
		http.StatusBadRequest,
		bob,
		http.MethodPost,
		"/api/collections/messages/records",
		map[string]any{
			"channel": channelID,
			"user":    bob.ID,
			"content": "I should not be able to post this",
		})
}

func TestOnlyOwnerCanDeleteServer(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	serverID, _ := env.MakeServer(alice)
	serverURL := testutils.ServersURL + "/" + serverID
	env.AddMember(serverID, bob.ID)

	env.Expect(http.StatusNotFound, bob, http.MethodDelete, serverURL, nil)
	env.Must(alice, http.MethodGet, serverURL, nil)

	env.Must(alice, http.MethodDelete, serverURL, nil)
	env.Expect(http.StatusNotFound, alice, http.MethodGet, serverURL, nil)
}

func TestOnlyServerManagersCanEditServer(t *testing.T) {
	env := testutils.NewEnv(t)
	alice, bob, serverID, _ := env.MakeServerWithMember()
	outsider := env.MakeUser("outsider")

	url := testutils.ServersURL + "/" + serverID
	body := map[string]any{"name": "Renamed"}

	env.Expect(
		http.StatusForbidden,
		bob,
		http.MethodPatch,
		url,
		body,
	)
	env.Expect(
		http.StatusForbidden,
		outsider,
		http.MethodPatch,
		url,
		body,
	)

	env.GrantPerms(serverID, bob, p.ManageServer)
	env.Must(bob, http.MethodPatch, url, body)
	env.Must(
		alice,
		http.MethodPatch,
		url,
		map[string]any{"name": "Renamed again"},
	)
}
