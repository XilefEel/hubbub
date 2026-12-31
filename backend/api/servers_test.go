package api_test

import (
	"net/http"
	"net/url"
	"testing"

	"hubbub/backend/testutils"
)

func makeInvite(env *testutils.Env, owner *testutils.User) (string, map[string]any) {
	env.T.Helper()

	server := env.Must(
		owner,
		http.MethodPost,
		"/api/collections/servers/records",
		map[string]any{"name": "Test Server"},
	)
	id, _ := server["id"].(string)

	return id, map[string]any{"inviteCode": server["inviteCode"]}
}

func countMemberships(env *testutils.Env, u *testutils.User, serverID string) int {
	env.T.Helper()

	filter := `server = "` + serverID + `" && user = "` + u.ID + `"`
	data := env.Must(
		u,
		http.MethodGet,
		"/api/collections/server_members/records?filter="+url.QueryEscape(filter),
		nil,
	)
	items, _ := data["items"].([]any)

	return len(items)
}

func TestLoggedOutUserCannotJoin(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	_, invite := makeInvite(env, alice)

	env.Expect(
		http.StatusUnauthorized,
		nil,
		http.MethodPost,
		testutils.JoinServerURL,
		invite,
	)
}

func TestUserCanJoinWithValidCode(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	serverID, invite := makeInvite(env, alice)

	res := env.Must(bob, http.MethodPost, testutils.JoinServerURL, invite)

	if res["serverId"] != serverID {
		t.Errorf("serverId = %v, want %v", res["serverId"], serverID)
	}
	if n := countMemberships(env, bob, serverID); n != 1 {
		t.Errorf("memberships = %d, want 1", n)
	}
}

func TestCannotJoinWithInvalidCode(t *testing.T) {
	env := testutils.NewEnv(t)
	bob := env.MakeUser("bob")

	env.Expect(
		http.StatusNotFound,
		bob,
		http.MethodPost,
		testutils.JoinServerURL,
		map[string]any{"inviteCode": "does-not-exist"},
	)
}

func TestCannotJoinWithoutCode(t *testing.T) {
	env := testutils.NewEnv(t)
	bob := env.MakeUser("bob")

	env.Expect(
		http.StatusBadRequest,
		bob,
		http.MethodPost,
		testutils.JoinServerURL,
		map[string]any{},
	)
}

func TestCannotJoinTwice(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	serverID, invite := makeInvite(env, alice)

	env.Must(bob, http.MethodPost, testutils.JoinServerURL, invite)
	env.Expect(
		http.StatusBadRequest,
		bob,
		http.MethodPost,
		testutils.JoinServerURL,
		invite,
	)

	if n := countMemberships(env, bob, serverID); n != 1 {
		t.Errorf("memberships = %d, want 1", n)
	}
}

func TestOwnerCannotRejoin(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	_, invite := makeInvite(env, alice)

	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPost,
		testutils.JoinServerURL,
		invite,
	)
}
