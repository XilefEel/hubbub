package testutils

import (
	"testing"

	"github.com/pocketbase/pocketbase/core"
	"github.com/pocketbase/pocketbase/tests"

	"hubbub/backend/api"
	"hubbub/backend/collections"
	"hubbub/backend/hooks"
	_ "hubbub/backend/migrations"
)

func records(collection string) string {
	return "/api/collections/" + collection + "/records"
}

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
		records(collections.Users),
		map[string]any{
			"name":            name,
			"email":           name + "@test.com",
			"password":        "password123",
			"passwordConfirm": "password123",
		})

	record, err := e.App.FindRecordById("users", data["id"].(string))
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
		records(collections.Servers),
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
