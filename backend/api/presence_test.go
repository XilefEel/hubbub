package api_test

import (
	"net/http"
	"testing"

	"hubbub/backend/testutils"
)

const (
	heartbeatURL = "/api/presence/heartbeat"
	usersURL     = "/api/collections/users/records/"
)

func heartbeat(env *testutils.Env, u *testutils.User) map[string]any {
	env.T.Helper()

	data := env.Must(u, http.MethodPost, heartbeatURL, nil)
	online, ok := data["online"].(map[string]any)
	if !ok {
		env.T.Fatalf("no online map in response: %v", data)
	}

	return online
}

func setPreference(env *testutils.Env, u *testutils.User, preference string) map[string]any {
	env.T.Helper()
	env.Must(u, http.MethodPatch, usersURL+u.ID,
		map[string]any{"presencePreference": preference})

	return heartbeat(env, u)
}

func wantStatus(t *testing.T, online map[string]any, u *testutils.User, want string) {
	t.Helper()
	if online[u.ID] != want {
		t.Errorf("status of %s = %v, want %s", u.ID, online[u.ID], want)
	}
}

func wantHidden(t *testing.T, online map[string]any, u *testutils.User) {
	t.Helper()
	if status, ok := online[u.ID]; ok {
		t.Errorf("%s should be hidden, got %v", u.ID, status)
	}
}

func TestLoggedOutUserCannotHeartbeat(t *testing.T) {
	env := testutils.NewEnv(t)

	env.Expect(
		http.StatusUnauthorized,
		nil,
		http.MethodPost,
		heartbeatURL,
		nil,
	)
}

func TestHeartbeatIncludesUser(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	wantStatus(t, heartbeat(env, alice), alice, "online")
}

func TestHeartbeatKeepsMultipleUsersOnline(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	carol := env.MakeUser("carol")

	heartbeat(env, alice)
	heartbeat(env, bob)
	online := heartbeat(env, carol)

	wantStatus(t, online, alice, "online")
	wantStatus(t, online, bob, "online")
	wantStatus(t, online, carol, "online")
}

func TestHeartbeatRefreshesPresence(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	heartbeat(env, alice)
	wantStatus(t, heartbeat(env, alice), alice, "online")
}

func TestUserCanUpdatePreference(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	wantStatus(t, setPreference(env, alice, "dnd"), alice, "dnd")
	wantStatus(t, setPreference(env, alice, "auto"), alice, "online")
}

func TestCannotSetInvalidPreference(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPatch,
		usersURL+alice.ID,
		map[string]any{"presencePreference": "invalid"},
	)
}

func TestInvisibleUserIsNotIncluded(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	setPreference(env, bob, "auto")
	online := setPreference(env, alice, "invisible")

	wantStatus(t, online, bob, "online")
	wantHidden(t, online, alice)
}

func TestInvisibleUserStaysHiddenFromOthers(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	setPreference(env, alice, "invisible")
	online := heartbeat(env, bob)

	wantHidden(t, online, alice)
	wantStatus(t, online, bob, "online")
}

func TestInvisibleUserCanReappear(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	heartbeat(env, alice)

	wantHidden(t, setPreference(env, alice, "invisible"), alice)
	wantStatus(t, setPreference(env, alice, "auto"), alice, "online")
}

func TestCannotUpdateOthersPreference(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	env.Expect(
		http.StatusNotFound,
		bob,
		http.MethodPatch,
		usersURL+alice.ID,
		map[string]any{"presencePreference": "dnd"},
	)
}

func TestPreferenceDoesNotAffectOthers(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	setPreference(env, alice, "dnd")
	setPreference(env, bob, "auto")
	online := heartbeat(env, alice)

	wantStatus(t, online, alice, "dnd")
	wantStatus(t, online, bob, "online")
}
