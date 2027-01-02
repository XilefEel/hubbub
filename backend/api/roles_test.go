package api_test

import (
	"net/http"
	"slices"
	"strings"
	"testing"

	"github.com/pocketbase/dbx"
	"github.com/pocketbase/pocketbase/core"

	"hubbub/backend/collections"
	p "hubbub/backend/permissions"
	"hubbub/backend/testutils"
)

const (
	createMethod  = http.MethodPost
	updateMethod  = http.MethodPatch
	assignMethod  = http.MethodPost
	removeMethod  = http.MethodDelete
	reorderMethod = http.MethodPut
)

type rolesSetup struct {
	env                          *testutils.Env
	owner, mod, member, outsider *testutils.User
	serverID                     string
	top, modRole, low, bot       string
}

func newRolesSetup(t *testing.T) rolesSetup {
	t.Helper()
	env := testutils.NewEnv(t)

	s := rolesSetup{env: env}
	s.owner = env.MakeUser("owner")
	s.mod = env.MakeUser("mod")
	s.member = env.MakeUser("member")
	s.outsider = env.MakeUser("outsider")
	s.serverID, _ = env.MakeServer(s.owner)

	env.AddMember(s.serverID, s.mod.ID)
	env.AddMember(s.serverID, s.member.ID)

	s.top = makeRole(env, s.serverID, "top", p.NoPerms, 0)
	s.modRole = makeRole(env, s.serverID, "mod", p.ManageRoles, 1)
	s.low = makeRole(env, s.serverID, "low", p.NoPerms, 2)
	s.bot = makeRole(env, s.serverID, "bot", p.Administrator, 3)

	giveRole(env, s.serverID, s.mod, s.modRole)
	return s
}

func makeRole(env *testutils.Env, serverID, name string, perms p.Permission, position int) string {
	env.T.Helper()
	col, err := env.App.FindCollectionByNameOrId(collections.Roles)
	if err != nil {
		env.T.Fatal(err)
	}
	role := core.NewRecord(col)
	role.Load(map[string]any{
		"server":      serverID,
		"name":        name,
		"permissions": int(perms),
		"position":    position,
	})
	if err := env.App.Save(role); err != nil {
		env.T.Fatal(err)
	}
	return role.Id
}

func membershipOf(env *testutils.Env, serverID string, u *testutils.User) *core.Record {
	env.T.Helper()
	record, err := env.App.FindFirstRecordByFilter(
		collections.ServerMembers,
		"server = {:server} && user = {:user}",
		dbx.Params{"server": serverID, "user": u.ID},
	)
	if err != nil {
		env.T.Fatal(err)
	}
	return record
}

func giveRole(env *testutils.Env, serverID string, u *testutils.User, roleID string) {
	env.T.Helper()
	member := membershipOf(env, serverID, u)
	member.Set("roles+", roleID)
	if err := env.App.Save(member); err != nil {
		env.T.Fatal(err)
	}
}

func hasRole(env *testutils.Env, serverID string, u *testutils.User, roleID string) bool {
	env.T.Helper()
	return slices.Contains(membershipOf(env, serverID, u).GetStringSlice("roles"), roleID)
}

func roleBody(name string, perms p.Permission) map[string]any {
	return map[string]any{
		"name":        name,
		"color":       "#ff0000",
		"permissions": perms,
	}
}

func TestLoggedOutUserCannotCreateRole(t *testing.T) {
	s := newRolesSetup(t)
	s.env.Expect(
		http.StatusUnauthorized,
		nil,
		createMethod, testutils.RolesURL(s.serverID),
		roleBody("new", p.NoPerms),
	)
}

func TestOnlyRoleManagersCanManageRoles(t *testing.T) {
	s := newRolesSetup(t)

	for _, u := range []*testutils.User{s.member, s.outsider} {
		s.env.Expect(
			http.StatusForbidden,
			u,
			createMethod,
			testutils.RolesURL(s.serverID),
			roleBody("new", p.NoPerms),
		)
		s.env.Expect(
			http.StatusForbidden,
			u,
			updateMethod,
			testutils.RoleURL(s.serverID, s.low),
			roleBody("renamed", p.NoPerms),
		)
		s.env.Expect(
			http.StatusForbidden,
			u,
			assignMethod,
			testutils.MemberRoleURL(s.serverID, s.member.ID, s.low),
			nil,
		)
		s.env.Expect(
			http.StatusForbidden,
			u,
			removeMethod,
			testutils.MemberRoleURL(s.serverID, s.mod.ID, s.modRole),
			nil,
		)
	}
}

func TestRoleManagerCanManageLowerRoles(t *testing.T) {
	s := newRolesSetup(t)
	assignURL := testutils.MemberRoleURL(s.serverID, s.member.ID, s.low)

	s.env.Must(s.mod, createMethod, testutils.RolesURL(s.serverID), roleBody("new", p.NoPerms))
	s.env.Must(s.mod, updateMethod, testutils.RoleURL(s.serverID, s.low), roleBody("renamed", p.NoPerms))

	s.env.Must(s.mod, assignMethod, assignURL, nil)
	if !hasRole(s.env, s.serverID, s.member, s.low) {
		t.Error("role was not assigned")
	}
	s.env.Must(s.mod, removeMethod, assignURL, nil)
	if hasRole(s.env, s.serverID, s.member, s.low) {
		t.Error("role was not removed")
	}
}

func TestRoleManagerCannotGrantMissingPermissions(t *testing.T) {
	s := newRolesSetup(t)

	s.env.Expect(
		http.StatusForbidden,
		s.mod,
		createMethod,
		testutils.RolesURL(s.serverID),
		roleBody("new", p.BanMembers),
	)
	s.env.Expect(
		http.StatusForbidden,
		s.mod,
		updateMethod,
		testutils.RoleURL(s.serverID, s.low),
		roleBody("low", p.BanMembers),
	)
}

func TestRoleManagerCannotAssignStrongerRole(t *testing.T) {
	s := newRolesSetup(t)

	s.env.Expect(
		http.StatusForbidden,
		s.mod,
		assignMethod,
		testutils.MemberRoleURL(s.serverID, s.mod.ID, s.bot),
		nil,
	)
	if hasRole(s.env, s.serverID, s.mod, s.bot) {
		t.Error("mod gave themselves the administrator role")
	}

	giveRole(s.env, s.serverID, s.member, s.bot)
	s.env.Expect(
		http.StatusForbidden,
		s.mod,
		removeMethod,
		testutils.MemberRoleURL(s.serverID, s.member.ID, s.bot),
		nil,
	)
}

func TestRoleManagerCannotTouchEqualOrHigherRoles(t *testing.T) {
	s := newRolesSetup(t)

	for _, roleID := range []string{s.top, s.modRole} {
		s.env.Expect(
			http.StatusForbidden,
			s.mod,
			updateMethod,
			testutils.RoleURL(s.serverID, roleID),
			roleBody("renamed", p.ManageRoles),
		)
		s.env.Expect(
			http.StatusForbidden,
			s.mod,
			assignMethod,
			testutils.MemberRoleURL(s.serverID, s.member.ID, roleID),
			nil,
		)
	}
}

func TestRoleManagerCannotChangeEqualOrHigherMembers(t *testing.T) {
	s := newRolesSetup(t)
	giveRole(s.env, s.serverID, s.member, s.modRole)

	for _, target := range []*testutils.User{s.member, s.owner} {
		s.env.Expect(
			http.StatusForbidden,
			s.mod,
			assignMethod,
			testutils.MemberRoleURL(s.serverID, target.ID, s.low),
			nil,
		)
	}
}

func TestRoleFromAnotherServerIsNotFound(t *testing.T) {
	s := newRolesSetup(t)
	otherID, _ := s.env.MakeServer(s.owner)
	foreign := makeRole(s.env, otherID, "foreign", p.NoPerms, 0)

	s.env.Expect(http.StatusNotFound,
		s.owner,
		updateMethod,
		testutils.RoleURL(s.serverID, foreign),
		roleBody("renamed", p.NoPerms),
	)
	s.env.Expect(http.StatusNotFound,
		s.owner,
		assignMethod,
		testutils.MemberRoleURL(s.serverID, s.member.ID, foreign),
		nil,
	)
}

func TestInvalidRoleInput(t *testing.T) {
	s := newRolesSetup(t)

	cases := map[string]map[string]any{
		"empty name":         roleBody("   ", p.NoPerms),
		"long name":          roleBody(strings.Repeat("a", 33), p.NoPerms),
		"bad color":          {"name": "new", "color": "red"},
		"unknown permission": roleBody("new", p.AllPerms+1),
	}

	for name, body := range cases {
		t.Run(name, func(t *testing.T) {
			status, data := s.env.Do(
				s.owner,
				createMethod,
				testutils.RolesURL(s.serverID),
				body,
			)
			if status != http.StatusBadRequest {
				t.Errorf("got %d, want 400: %v", status, data)
			}
		})
	}
}

func roleIDs(env *testutils.Env, serverID string) []string {
	env.T.Helper()
	roles, err := env.App.FindAllRecords(collections.Roles, dbx.HashExp{"server": serverID})
	if err != nil {
		env.T.Fatal(err)
	}

	ids := []string{}
	for _, r := range roles {
		ids = append(ids, r.Id)
	}

	return ids
}

func TestOnlyOwnerCanReorderRoles(t *testing.T) {
	s := newRolesSetup(t)
	giveRole(s.env, s.serverID, s.member, s.bot)

	ids := roleIDs(s.env, s.serverID)
	slices.Reverse(ids)
	body := map[string]any{"roleIds": ids}

	s.env.Expect(http.StatusForbidden,
		s.member,
		reorderMethod,
		testutils.ReorderURL(s.serverID),
		body,
	)
	s.env.Expect(http.StatusNoContent,
		s.owner,
		reorderMethod,
		testutils.ReorderURL(s.serverID),
		body,
	)

	for i, id := range ids {
		role, err := s.env.App.FindRecordById(collections.Roles, id)
		if err != nil {
			t.Fatal(err)
		}
		if role.GetInt("position") != i {
			t.Errorf("position of %s = %d, want %d", role.GetString("name"), role.GetInt("position"), i)
		}
	}
}

func TestInvalidReorderIsRejected(t *testing.T) {
	s := newRolesSetup(t)
	ids := roleIDs(s.env, s.serverID)

	duplicate := slices.Clone(ids)
	duplicate[0] = duplicate[1]
	foreign := slices.Clone(ids)
	foreign[0] = "doesnotexist000"

	for _, bad := range [][]string{ids[1:], duplicate, foreign} {
		s.env.Expect(
			http.StatusBadRequest,
			s.owner,
			reorderMethod,
			testutils.ReorderURL(s.serverID),
			map[string]any{"roleIds": bad},
		)
	}

	top, err := s.env.App.FindRecordById(collections.Roles, s.top)
	if err != nil {
		t.Fatal(err)
	}
	if top.GetInt("position") != 0 {
		t.Errorf("top position = %d, want 0", top.GetInt("position"))
	}
}
