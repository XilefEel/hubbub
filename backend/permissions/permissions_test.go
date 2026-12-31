package permissions_test

import (
	"math"
	"testing"

	"github.com/pocketbase/pocketbase/core"

	"hubbub/backend/collections"
	p "hubbub/backend/permissions"
	"hubbub/backend/testutils"
)

func TestHas(t *testing.T) {
	perms := p.ManageChannels | p.KickMembers

	cases := []struct {
		name string
		want p.Permission
		ok   bool
	}{
		{"has the permission", p.KickMembers, true},
		{"has both permissions", p.ManageChannels | p.KickMembers, true},
		{"lacks the permission", p.BanMembers, false},
		{"has only one of two", p.KickMembers | p.BanMembers, false},
	}

	for _, c := range cases {
		if got := perms.Has(c.want); got != c.ok {
			t.Errorf("%s: got %v, want %v", c.name, got, c.ok)
		}
	}
}

func TestAdd(t *testing.T) {
	var perms p.Permission
	perms.Add(p.KickMembers)
	perms.Add(p.BanMembers)

	if perms != p.KickMembers|p.BanMembers {
		t.Errorf("perms = %d", perms)
	}
}

func TestIsValid(t *testing.T) {
	if !p.Permission(p.AllPerms).IsValid() {
		t.Error("AllPerms should be valid")
	}
	if p.Permission(p.AllPerms + 1).IsValid() {
		t.Error("unknown bit should be invalid")
	}
}

func TestOutranks(t *testing.T) {
	if !p.Outranks(1, 2) {
		t.Error("lower position should outrank")
	}
	if p.Outranks(2, 1) {
		t.Error("higher position should not outrank")
	}
	if p.Outranks(1, 1) {
		t.Error("equal ranks should not outrank")
	}
}

func newRecord(t *testing.T, app core.App, collection string, data map[string]any) *core.Record {
	t.Helper()

	col, err := app.FindCollectionByNameOrId(collection)
	if err != nil {
		t.Fatal(err)
	}
	record := core.NewRecord(col)
	record.Load(data)

	return record
}

func TestGetPermsAndMemberRank(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	serverID, _ := env.MakeServer(alice)
	otherID, _ := env.MakeServer(alice)

	server, err := env.App.FindRecordById("servers", serverID)
	if err != nil {
		t.Fatal(err)
	}

	role := func(server, name string, perms p.Permission, position int) string {
		record := newRecord(t, env.App, collections.Roles, map[string]any{
			"server": server, "name": name, "permissions": int(perms), "position": position,
		})
		if err := env.App.Save(record); err != nil {
			t.Fatal(err)
		}
		return record.Id
	}

	admin := role(serverID, "admin", p.Administrator, 10)
	kicker := role(serverID, "kicker", p.KickMembers, 20)
	banner := role(serverID, "banner", p.BanMembers, 30)
	foreign := role(otherID, "foreign", p.Administrator, 1)

	cases := []struct {
		name   string
		server string
		user   string
		roles  []string
		perms  p.Permission
		rank   int
	}{
		{"owner gets everything", serverID, alice.ID, nil, p.AllPerms, math.MinInt},
		{"member without roles gets nothing", serverID, bob.ID, nil, p.NoPerms, math.MaxInt},
		{"single role grants its permission", serverID, bob.ID, []string{kicker}, p.KickMembers, 20},
		{"multiple roles combine, top rank wins", serverID, bob.ID, []string{banner, kicker}, p.KickMembers | p.BanMembers, 20},
		{"administrator role grants everything", serverID, bob.ID, []string{admin}, p.AllPerms, 10},
		{"role from another server is ignored", serverID, bob.ID, []string{foreign}, p.NoPerms, math.MaxInt},
		{"membership from another server is rejected", otherID, alice.ID, []string{admin}, p.NoPerms, math.MaxInt},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			member := newRecord(
				t,
				env.App,
				collections.ServerMembers,
				map[string]any{
					"server":          c.server,
					"user":            c.user,
					collections.Roles: c.roles,
				},
			)

			if got := p.GetPerms(env.App, server, member); got != c.perms {
				t.Errorf("perms = %d, want %d", got, c.perms)
			}
			if got := p.MemberRank(env.App, server, member); got != c.rank {
				t.Errorf("rank = %d, want %d", got, c.rank)
			}
		})
	}
}
