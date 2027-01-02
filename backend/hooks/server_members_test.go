package hooks_test

import (
	"net/http"
	"testing"

	"github.com/pocketbase/dbx"

	"hubbub/backend/collections"
	"hubbub/backend/testutils"
)

func membershipURL(env *testutils.Env, serverID, userID string) string {
	env.T.Helper()

	record, err := env.App.FindFirstRecordByFilter(
		collections.ServerMembers,
		"server = {:server} && user = {:user}",
		dbx.Params{"server": serverID, "user": userID},
	)
	if err != nil {
		env.T.Fatal(err)
	}

	return testutils.ServerMembersURL + "/" + record.Id
}

func TestMemberCanLeaveServer(t *testing.T) {
	env := testutils.NewEnv(t)
	alice, bob, serverID, _ := env.MakeServerWithMember()
	bobURL := membershipURL(env, serverID, bob.ID)

	env.Must(
		bob,
		http.MethodDelete,
		bobURL,
		nil,
	)

	env.Expect(
		http.StatusNotFound,
		alice,
		http.MethodGet,
		bobURL,
		nil,
	)
}

func TestMemberCannotKickMember(t *testing.T) {
	env := testutils.NewEnv(t)
	alice, bob, serverID, _ := env.MakeServerWithMember()
	carol := env.MakeUser("carol")

	env.AddMember(serverID, carol.ID)
	carolURL := membershipURL(env, serverID, carol.ID)

	env.Expect(
		http.StatusNotFound,
		bob,
		http.MethodDelete,
		carolURL,
		nil,
	)

	membership := env.Must(
		alice,
		http.MethodGet,
		carolURL,
		nil,
	)
	if membership["user"] != carol.ID {
		t.Errorf("user = %v, want %v", membership["user"], carol.ID)
	}
}

func TestNobodyCanUpdateMemberships(t *testing.T) {
	env := testutils.NewEnv(t)
	alice, bob, serverID, _ := env.MakeServerWithMember()
	otherID, _ := env.MakeServer(alice)
	bobURL := membershipURL(env, serverID, bob.ID)

	for _, u := range []*testutils.User{alice, bob} {
		env.Expect(
			http.StatusForbidden,
			u,
			http.MethodPatch,
			bobURL,
			map[string]any{"server": otherID},
		)
	}
}
