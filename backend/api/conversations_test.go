package api_test

import (
	"fmt"
	"net/http"
	"net/url"
	"slices"
	"testing"

	"hubbub/backend/testutils"
)

const (
	openDmURL        = "/api/dms/open"
	groupURL         = "/api/dms/group"
	conversationsURL = "/api/collections/conversations/records/"
)

func memberIDs(env *testutils.Env, u *testutils.User, conversationID string) []string {
	env.T.Helper()

	filter := `conversation = "` + conversationID + `"`
	data := env.Must(
		u,
		http.MethodGet,
		"/api/collections/conversation_members/records?filter="+url.QueryEscape(filter),
		nil,
	)
	items, _ := data["items"].([]any)

	ids := []string{}
	for _, item := range items {
		member, _ := item.(map[string]any)
		id, _ := member["user"].(string)
		ids = append(ids, id)
	}
	slices.Sort(ids)

	return ids
}

func wantMembers(env *testutils.Env, u *testutils.User, conversationID string, want ...*testutils.User) {
	env.T.Helper()

	wantIDs := []string{}
	for _, user := range want {
		wantIDs = append(wantIDs, user.ID)
	}
	slices.Sort(wantIDs)

	if got := memberIDs(env, u, conversationID); !slices.Equal(got, wantIDs) {
		env.T.Errorf("members = %v, want %v", got, wantIDs)
	}
}

func TestLoggedOutUserCannotOpenDm(t *testing.T) {
	env := testutils.NewEnv(t)
	bob := env.MakeUser("bob")

	env.Expect(
		http.StatusUnauthorized,
		nil,
		http.MethodPost,
		openDmURL,
		map[string]any{"userId": bob.ID},
	)
}

func TestCannotOpenDmWithSelf(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")

	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPost,
		openDmURL,
		map[string]any{"userId": alice.ID},
	)
}

func TestUnrelatedUsersCannotOpenDm(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")

	env.Expect(
		http.StatusForbidden,
		alice,
		http.MethodPost,
		openDmURL,
		map[string]any{"userId": bob.ID},
	)
}

func TestServerMembersCanOpenAndReuseDm(t *testing.T) {
	env := testutils.NewEnv(t)
	alice, bob, _, _ := env.MakeServerWithMember()

	first := env.OpenDm(alice, bob)
	second := env.OpenDm(bob, alice)

	if second != first {
		t.Errorf("second conversation = %s, want %s", second, first)
	}
	wantMembers(env, alice, first, alice, bob)
}

func TestFriendsCanOpenDm(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	env.MakeFriends(alice, bob)

	id := env.OpenDm(alice, bob)

	conversation := env.Must(
		alice,
		http.MethodGet,
		conversationsURL+id,
		nil,
	)
	if conversation["isGroup"] != false {
		t.Errorf("isGroup = %v, want false", conversation["isGroup"])
	}
	wantMembers(env, alice, id, alice, bob)
}

func TestGroupNeedsThreePeople(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	env.MakeFriends(alice, bob)

	env.Expect(
		http.StatusBadRequest,
		alice,
		http.MethodPost,
		groupURL,
		map[string]any{"userIds": []string{bob.ID}, "name": "Too Small"},
	)
}

func TestGroupCannotExceedTenPeople(t *testing.T) {
	env := testutils.NewEnv(t)
	owner := env.MakeUser("owner")

	ids := []string{}
	for i := range 10 {
		user := env.MakeUser(fmt.Sprintf("group-%d", i))
		env.MakeFriends(owner, user)
		ids = append(ids, user.ID)
	}

	env.Expect(
		http.StatusBadRequest,
		owner,
		http.MethodPost,
		groupURL,
		map[string]any{"userIds": ids, "name": "Too Big"},
	)
}

func TestGroupOnlyAllowsFriends(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	carol := env.MakeUser("carol")
	dave := env.MakeUser("dave")

	env.MakeFriends(alice, bob)
	env.MakeFriends(alice, carol)

	env.Expect(
		http.StatusForbidden,
		alice,
		http.MethodPost,
		groupURL,
		map[string]any{
			"userIds": []string{bob.ID, dave.ID, carol.ID},
			"name":    "Friends",
		},
	)
}

func TestGroupDeduplicatesMembers(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	carol := env.MakeUser("carol")

	env.MakeFriends(alice, bob)
	env.MakeFriends(alice, carol)

	group := env.Must(
		alice,
		http.MethodPost,
		groupURL,
		map[string]any{
			"userIds": []string{alice.ID, bob.ID, bob.ID, carol.ID},
			"name":    "Friends",
		},
	)
	id, _ := group["conversationId"].(string)

	wantMembers(env, alice, id, alice, bob, carol)
}

func TestOnlyOwnerCanEditGroup(t *testing.T) {
	env := testutils.NewEnv(t)
	alice := env.MakeUser("alice")
	bob := env.MakeUser("bob")
	carol := env.MakeUser("carol")
	dave := env.MakeUser("dave")

	env.MakeFriends(alice, bob)
	env.MakeFriends(alice, carol)
	env.MakeFriends(alice, dave)

	created := env.Must(
		alice,
		http.MethodPost,
		groupURL,
		map[string]any{
			"userIds": []string{bob.ID, carol.ID},
			"name":    "Original",
		},
	)
	id, _ := created["conversationId"].(string)

	env.Expect(
		http.StatusForbidden,
		bob,
		http.MethodPatch, groupURL+"/"+id,
		map[string]any{"name": "Unauthorized"},
	)

	updated := env.Must(
		alice,
		http.MethodPatch,
		groupURL+"/"+id,
		map[string]any{
			"name":    "Renamed",
			"userIds": []string{dave.ID},
		},
	)
	if updated["conversationId"] != id {
		t.Errorf("conversationId = %v, want %s", updated["conversationId"], id)
	}

	conversation := env.Must(
		alice,
		http.MethodGet,
		conversationsURL+id,
		nil,
	)
	if conversation["name"] != "Renamed" {
		t.Errorf("name = %v, want Renamed", conversation["name"])
	}

	wantMembers(env, alice, id, alice, bob, carol, dave)
}
