package hooks_test

import (
	"net/http"
	"testing"

	"hubbub/backend/testutils"
)

const friendshipsURL = "/api/collections/friendships/records"

func sendFriendRequest(env *testutils.Env, from, to *testutils.User) string {
	env.T.Helper()

	friendship := env.Must(
		from,
		http.MethodPost,
		friendshipsURL,
		map[string]any{
			"requester": from.ID,
			"addressee": to.ID,
			"status":    "pending",
		},
	)
	id, _ := friendship["id"].(string)
	return friendshipsURL + "/" + id
}

func TestCannotCreateAcceptedFriendship(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPost,
		friendshipsURL,
		map[string]any{
			"requester": alice.ID,
			"addressee": bob.ID,
			"status":    "accepted",
		},
	)
}

func TestAddresseeCanAcceptRequest(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	friendshipURL := sendFriendRequest(env, alice, bob)

	env.Must(
		bob,
		http.MethodPatch,
		friendshipURL,
		map[string]any{"status": "accepted"},
	)

	friendship := env.Must(bob, http.MethodGet, friendshipURL, nil)
	if friendship["status"] != "accepted" {
		t.Errorf("status = %v, want accepted", friendship["status"])
	}
}

func TestRequesterCannotAcceptOwnRequest(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	friendshipURL := sendFriendRequest(env, alice, bob)

	env.Expect(
		http.StatusNotFound,
		alice,
		http.MethodPatch,
		friendshipURL,
		map[string]any{"status": "accepted"},
	)

	friendship := env.Must(bob, http.MethodGet, friendshipURL, nil)
	if friendship["status"] != "pending" {
		t.Errorf("status = %v, want pending", friendship["status"])
	}
}

func TestAddresseeCannotChangeParticipants(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	carol := env.MakeUser("carol")

	friendshipURL := sendFriendRequest(env, alice, bob)

	env.Expect(
		http.StatusNotFound,
		bob,
		http.MethodPatch,
		friendshipURL,
		map[string]any{"requester": carol.ID},
	)

	friendship := env.Must(bob, http.MethodGet, friendshipURL, nil)
	if friendship["requester"] != alice.ID {
		t.Errorf("requester = %v, want %v", friendship["requester"], alice.ID)
	}
}
