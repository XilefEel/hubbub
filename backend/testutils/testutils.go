package testutils

import (
	"net/http"
	"testing"

	"github.com/pocketbase/dbx"
	"github.com/pocketbase/pocketbase/core"
	"github.com/pocketbase/pocketbase/tests"

	"hubbub/backend/api"
	"hubbub/backend/collections"
	"hubbub/backend/hooks"
	_ "hubbub/backend/migrations"
	"hubbub/backend/permissions"
)

func NewApp(t testing.TB) *tests.TestApp {
	t.Helper()
	app, err := tests.NewTestApp(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}

	hooks.Register(app)

	app.OnServe().BindFunc(func(se *core.ServeEvent) error {
		api.RegisterRoutes(se)
		return se.Next()
	})

	return app
}

func (e *Env) MakeUser(name string) *User {
	e.T.Helper()

	data := e.Must(
		nil,
		"POST",
		UsersURL,
		map[string]any{
			"name":            name,
			"email":           name + "@test.com",
			"password":        "password123",
			"passwordConfirm": "password123",
		})

	record, err := e.App.FindRecordById(collections.Users, data["id"].(string))
	if err != nil {
		e.T.Fatal(err)
	}

	token, err := record.NewAuthToken()
	if err != nil {
		e.T.Fatal(err)
	}

	return &User{ID: record.Id, Token: token}
}

func (e *Env) MakeServer(owner *User) (string, string) {
	e.T.Helper()
	data := e.Must(
		owner,
		"POST",
		ServersURL,
		map[string]any{"name": "Test Server"},
	)

	id := data["id"].(string)
	channel, err := e.App.FindFirstRecordByData(collections.Channels, "server", id)
	if err != nil {
		e.T.Fatal(err)
	}

	return id, channel.Id
}

func (e *Env) AddMember(serverID, userID string) {
	e.T.Helper()
	col, err := e.App.FindCollectionByNameOrId(collections.ServerMembers)
	if err != nil {
		e.T.Fatal(err)
	}

	record := core.NewRecord(col)
	record.Set("server", serverID)
	record.Set("user", userID)
	if err := e.App.Save(record); err != nil {
		e.T.Fatal(err)
	}
}

func (e *Env) MakeServerWithMember() (alice, bob *User, serverID, channelID string) {
	e.T.Helper()

	alice = e.MakeUser("alice")
	bob = e.MakeUser("bob")
	serverID, channelID = e.MakeServer(alice)

	e.AddMember(serverID, bob.ID)

	return alice, bob, serverID, channelID
}

func (e *Env) MakeFriends(requester, addressee *User) {
	e.T.Helper()
	const friendshipsURL = "/api/collections/friendships/records"

	friendship := e.Must(requester, http.MethodPost, friendshipsURL, map[string]any{
		"requester": requester.ID,
		"addressee": addressee.ID,
		"status":    "pending",
	})
	id, _ := friendship["id"].(string)

	e.Must(
		addressee,
		http.MethodPatch,
		friendshipsURL+"/"+id,
		map[string]any{"status": "accepted"},
	)
}

func (e *Env) OpenDm(u, target *User) string {
	e.T.Helper()

	data := e.Must(
		u,
		http.MethodPost,
		"/api/dms/open",
		map[string]any{"userId": target.ID},
	)

	id, ok := data["conversationId"].(string)
	if !ok {
		e.T.Fatalf("no conversationId in response: %v", data)
	}

	return id
}

func (e *Env) MakeChannel(owner *User, serverID, name, channelType string) string {
	e.T.Helper()

	channel := e.Must(
		owner,
		http.MethodPost,
		"/api/collections/channels/records",
		map[string]any{
			"name":   name,
			"server": serverID,
			"type":   channelType,
		},
	)

	id, ok := channel["id"].(string)
	if !ok {
		e.T.Fatalf("no id in response: %v", channel)
	}

	return id
}

func (e *Env) GrantPerms(serverID string, u *User, perms permissions.Permission) {
	e.T.Helper()

	roles, err := e.App.FindCollectionByNameOrId(collections.Roles)
	if err != nil {
		e.T.Fatal(err)
	}

	role := core.NewRecord(roles)
	role.Load(map[string]any{
		"server":      serverID,
		"name":        "granted",
		"permissions": int(perms),
		"position":    1,
	})
	if err := e.App.Save(role); err != nil {
		e.T.Fatal(err)
	}

	member, err := e.App.FindFirstRecordByFilter(
		collections.ServerMembers,
		"server = {:server} && user = {:user}",
		dbx.Params{"server": serverID, "user": u.ID},
	)
	if err != nil {
		e.T.Fatal(err)
	}

	member.Set("roles+", role.Id)
	if err := e.App.Save(member); err != nil {
		e.T.Fatal(err)
	}
}
