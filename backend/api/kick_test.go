package api_test

import (
	"net/http"
	"testing"

	"github.com/pocketbase/dbx"

	"hubbub/backend/collections"
	p "hubbub/backend/permissions"
	"hubbub/backend/testutils"
)

func isMember(env *testutils.Env, serverID string, u *testutils.User) bool {
	env.T.Helper()
	count, err := env.App.CountRecords(
		collections.ServerMembers,
		dbx.HashExp{"server": serverID, "user": u.ID},
	)
	if err != nil {
		env.T.Fatal(err)
	}
	return count == 1
}

func newKickSetup(t *testing.T) (env *testutils.Env, serverID string, owner, mod, member *testutils.User) {
	t.Helper()
	env = testutils.NewEnv(t)
	owner = env.MakeUser("owner")
	mod = env.MakeUser("mod")
	member = env.MakeUser("member")
	serverID, _ = env.MakeServer(owner)

	env.AddMember(serverID, mod.ID)
	env.AddMember(serverID, member.ID)

	giveRole(
		env,
		serverID,
		mod,
		makeRole(env, serverID, "mod", p.KickMembers, 1),
	)

	return env, serverID, owner, mod, member
}

func TestKickerCanKickLowerMember(t *testing.T) {
	env, serverID, _, mod, member := newKickSetup(t)

	env.Expect(
		http.StatusNoContent,
		mod,
		http.MethodDelete,
		testutils.KickURL(serverID, member.ID),
		nil,
	)
	if isMember(env, serverID, member) {
		t.Error("member was not kicked")
	}
}

func TestOwnerCanKickModerator(t *testing.T) {
	env, serverID, owner, mod, _ := newKickSetup(t)

	env.Expect(
		http.StatusNoContent,
		owner,
		http.MethodDelete,
		testutils.KickURL(serverID, mod.ID),
		nil,
	)
	if isMember(env, serverID, mod) {
		t.Error("mod was not kicked")
	}
}

func TestCannotKickWithoutPermission(t *testing.T) {
	env, serverID, _, mod, member := newKickSetup(t)
	outsider := env.MakeUser("outsider")

	env.Expect(
		http.StatusUnauthorized,
		nil,
		http.MethodDelete,
		testutils.KickURL(serverID, member.ID),
		nil,
	)
	env.Expect(
		http.StatusForbidden,
		outsider,
		http.MethodDelete,
		testutils.KickURL(serverID, member.ID),
		nil,
	)
	env.Expect(
		http.StatusForbidden,
		member,
		http.MethodDelete,
		testutils.KickURL(serverID, mod.ID),
		nil,
	)

	if !isMember(env, serverID, member) || !isMember(env, serverID, mod) {
		t.Error("someone was kicked")
	}
}

func TestCannotKickOwnerOrEqualOrHigher(t *testing.T) {
	env, serverID, owner, mod, member := newKickSetup(t)
	higher := env.MakeUser("higher")

	env.AddMember(serverID, higher.ID)
	giveRole(
		env,
		serverID,
		higher,
		makeRole(env, serverID, "higher", p.NoPerms, 0),
	)

	equal := member
	giveRole(env,
		serverID,
		equal,
		makeRole(env, serverID, "equal", p.NoPerms, 1),
	)

	for _, target := range []*testutils.User{owner, higher, equal} {
		env.Expect(
			http.StatusForbidden,
			mod,
			http.MethodDelete,
			testutils.KickURL(serverID, target.ID),
			nil,
		)
		if !isMember(env, serverID, target) {
			t.Errorf("%s was kicked", target.ID)
		}
	}
}

func TestCannotKickNonMember(t *testing.T) {
	env, serverID, _, mod, _ := newKickSetup(t)
	outsider := env.MakeUser("outsider")

	env.Expect(
		http.StatusNotFound,
		mod,
		http.MethodDelete,
		testutils.KickURL(serverID, outsider.ID),
		nil,
	)
}
