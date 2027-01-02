package api_test

import (
	"net/http"
	"testing"

	"github.com/pocketbase/dbx"

	"hubbub/backend/collections"
	p "hubbub/backend/permissions"
	"hubbub/backend/testutils"
)

func newBanSetup(t *testing.T) (env *testutils.Env, serverID string, owner, mod, member *testutils.User) {
	t.Helper()

	env = testutils.NewEnv(t)
	owner = env.MakeUser("owner")
	mod = env.MakeUser("mod")
	member = env.MakeUser("member")

	serverID, _ = env.MakeServer(owner)
	env.AddMember(serverID, mod.ID)
	env.AddMember(serverID, member.ID)
	giveRole(env, serverID, mod, makeRole(env, serverID, "mod", p.BanMembers, 1))

	return env, serverID, owner, mod, member
}

func hasBan(env *testutils.Env, serverID string, u *testutils.User) bool {
	env.T.Helper()
	count, err := env.App.CountRecords(collections.ServerBans,
		dbx.HashExp{"server": serverID, "user": u.ID})
	if err != nil {
		env.T.Fatal(err)
	}
	return count == 1
}

func inviteFor(env *testutils.Env, serverID string) map[string]any {
	env.T.Helper()
	server, err := env.App.FindRecordById(collections.Servers, serverID)
	if err != nil {
		env.T.Fatal(err)
	}
	return map[string]any{"inviteCode": server.GetString("inviteCode")}
}

func TestBanRemovesMemberAndRecordsBan(t *testing.T) {
	env, serverID, _, mod, member := newBanSetup(t)

	env.Expect(
		http.StatusNoContent,
		mod,
		http.MethodPost,
		testutils.BanURL(serverID, member.ID),
		nil,
	)
	if isMember(env, serverID, member) {
		t.Error("member is still in the server")
	}

	ban, err := env.App.FindFirstRecordByData(
		collections.ServerBans,
		"user",
		member.ID,
	)
	if err != nil {
		t.Fatal(err)
	}
	if ban.GetString("server") != serverID || ban.GetString("bannedBy") != mod.ID {
		t.Errorf("ban has server %s, bannedBy %s", ban.GetString("server"), ban.GetString("bannedBy"))
	}
}

func TestOwnerCanBanModerator(t *testing.T) {
	env, serverID, owner, mod, _ := newBanSetup(t)

	env.Expect(
		http.StatusNoContent,
		owner,
		http.MethodPost,
		testutils.BanURL(serverID, mod.ID),
		nil,
	)
	if isMember(env, serverID, mod) || !hasBan(env, serverID, mod) {
		t.Error("mod was not banned")
	}
}

func TestOnlyBannersCanManageBans(t *testing.T) {
	env, serverID, _, mod, member := newBanSetup(t)

	outsider := env.MakeUser("outsider")
	kicker := env.MakeUser("kicker")
	env.AddMember(serverID, kicker.ID)

	giveRole(
		env,
		serverID,
		kicker,
		makeRole(env, serverID, "kicker", p.KickMembers, 2),
	)
	target := env.MakeUser("banned")
	env.AddMember(serverID, target.ID)

	env.Must(
		mod,
		http.MethodPost,
		testutils.BanURL(serverID, target.ID),
		nil,
	)
	env.Expect(
		http.StatusUnauthorized,
		nil,
		http.MethodPost,
		testutils.BanURL(serverID, member.ID),
		nil,
	)

	for _, u := range []*testutils.User{outsider, member, kicker} {
		env.Expect(
			http.StatusForbidden,
			u,
			http.MethodPost,
			testutils.BanURL(serverID, mod.ID),
			nil,
		)
		env.Expect(
			http.StatusForbidden,
			u,
			http.MethodGet,
			testutils.BansURL(serverID),
			nil,
		)
		env.Expect(
			http.StatusForbidden,
			u,
			http.MethodDelete,
			testutils.BanURL(serverID, target.ID),
			nil,
		)
	}

	if !isMember(env, serverID, member) || !isMember(env, serverID, mod) {
		t.Error("someone was banned")
	}
	if !hasBan(env, serverID, target) {
		t.Error("ban was removed")
	}
}

func TestCannotBanOwnerOrEqualOrHigher(t *testing.T) {
	env, serverID, owner, mod, member := newBanSetup(t)
	higher := env.MakeUser("higher")
	env.AddMember(serverID, higher.ID)

	giveRole(
		env,
		serverID,
		higher,
		makeRole(env, serverID, "higher", p.NoPerms, 0),
	)
	giveRole(
		env,
		serverID,
		member,
		makeRole(env, serverID, "equal", p.NoPerms, 1),
	)

	for _, target := range []*testutils.User{owner, higher, member} {
		env.Expect(
			http.StatusForbidden,
			mod,
			http.MethodPost,
			testutils.BanURL(serverID, target.ID),
			nil,
		)
		if !isMember(env, serverID, target) || hasBan(env, serverID, target) {
			t.Errorf("%s was banned", target.ID)
		}
	}
}

func TestCannotBanNonMember(t *testing.T) {
	env, serverID, _, mod, _ := newBanSetup(t)
	outsider := env.MakeUser("outsider")
	env.Expect(
		http.StatusNotFound,
		mod,
		http.MethodPost,
		testutils.BanURL(serverID, outsider.ID),
		nil,
	)
}

func TestBannedUserIsLockedOutUntilUnbanned(t *testing.T) {
	env, serverID, _, mod, member := newBanSetup(t)

	channel, err := env.App.FindFirstRecordByData(
		collections.Channels,
		"server",
		serverID,
	)
	if err != nil {
		t.Fatal(err)
	}
	invite := inviteFor(env, serverID)

	env.Must(
		mod,
		http.MethodPost,
		testutils.BanURL(serverID, member.ID),
		nil,
	)
	env.Expect(
		http.StatusNotFound,
		member,
		http.MethodGet,
		testutils.ServersURL+"/"+serverID,
		nil,
	)
	env.Expect(
		http.StatusBadRequest,
		member,
		http.MethodPost,
		testutils.MessagesURL,
		map[string]any{
			"channel": channel.Id,
			"user":    member.ID,
			"content": "hi",
		},
	)

	status, data := env.Do(
		member,
		http.MethodPost,
		testutils.JoinServerURL,
		invite,
	)
	if status < 400 || status >= 500 {
		t.Errorf("join while banned: got %d: %v", status, data)
	}
	if isMember(env, serverID, member) {
		t.Fatal("banned user rejoined")
	}

	env.Expect(
		http.StatusNoContent,
		mod,
		http.MethodDelete,
		testutils.BanURL(serverID, member.ID),
		nil,
	)
	env.Must(
		member,
		http.MethodPost,
		testutils.JoinServerURL,
		invite,
	)
	if !isMember(env, serverID, member) {
		t.Error("user could not rejoin after unban")
	}
}

func TestBanOnlyAppliesToItsServer(t *testing.T) {
	env, serverID, owner, mod, member := newBanSetup(t)
	otherID, _ := env.MakeServer(owner)

	env.Must(
		mod,
		http.MethodPost,
		testutils.BanURL(serverID, member.ID),
		nil,
	)
	env.Must(
		member,
		http.MethodPost,
		testutils.JoinServerURL,
		inviteFor(env, otherID),
	)

	if bans := env.GetList(owner, testutils.BansURL(otherID)); len(bans) != 0 {
		t.Errorf("other server lists %d bans, want 0", len(bans))
	}
	bans := env.GetList(mod, testutils.BansURL(serverID))
	if len(bans) != 1 || bans[0]["user"] != member.ID {
		t.Errorf("bans = %v", bans)
	}
}

func TestCannotUnbanUserWhoIsNotBanned(t *testing.T) {
	env, serverID, _, mod, member := newBanSetup(t)
	env.Expect(
		http.StatusNotFound,
		mod,
		http.MethodDelete,
		testutils.BanURL(serverID, member.ID),
		nil,
	)
}
