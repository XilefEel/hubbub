package api

import (
	"hubbub/backend/collections"
	"hubbub/backend/membership"
	"hubbub/backend/permissions"
	"net/http"
	"strings"

	"github.com/pocketbase/dbx"
	"github.com/pocketbase/pocketbase/core"
)

func joinServerHandler(e *core.RequestEvent) error {
	var body struct {
		InviteCode string `json:"inviteCode"`
	}
	if err := e.BindBody(&body); err != nil || strings.TrimSpace(body.InviteCode) == "" {
		return e.BadRequestError("inviteCode is required", err)
	}

	// find the server by invite code
	cleanInviteCode := strings.ToLower(strings.TrimSpace(body.InviteCode))

	server, err := e.App.FindFirstRecordByFilter(
		collections.Servers,
		"inviteCode = {:code}",
		dbx.Params{"code": cleanInviteCode},
	)
	if err != nil {
		return e.NotFoundError("Server not found", err)
	}

	// check if the user is already a member of the server
	existing, _ := membership.Find(e.App, server.Id, e.Auth.Id)
	if existing != nil {
		return e.BadRequestError("You are already a member of this server", nil)
	}

	// add the user to server_members
	collection, err := e.App.FindCollectionByNameOrId(collections.ServerMembers)
	if err != nil {
		return e.InternalServerError("Failed to join server", err)
	}

	membership := core.NewRecord(collection)
	membership.Set("server", server.Id)
	membership.Set("user", e.Auth.Id)

	if err := e.App.Save(membership); err != nil {
		return e.InternalServerError("Failed to join server", err)
	}

	return e.JSON(http.StatusOK, map[string]any{
		"message":  "Successfully joined the server",
		"serverId": server.Id,
	})
}

func kickMemberHandler(e *core.RequestEvent) error {
	server, actor, err := getServerAndActor(e)
	if err != nil {
		return err
	}

	if !permissions.Can(e.App, server, actor, permissions.KickMembers) {
		return e.ForbiddenError("You don't have permission to kick members", nil)
	}

	target, err := membership.Find(e.App, server.Id, e.Request.PathValue("userId"))
	if err != nil {
		return e.NotFoundError("Member not found", nil)
	}
	if target.GetString("user") == server.GetString("owner") {
		return e.ForbiddenError("The server owner can't be kicked", nil)
	}

	actorRank := permissions.MemberRank(e.App, server, actor)
	targetRank := permissions.MemberRank(e.App, server, target)
	if !permissions.Outranks(actorRank, targetRank) {
		return e.ForbiddenError("That member is equal or higher than you", nil)
	}

	if err := e.App.Delete(target); err != nil {
		return e.InternalServerError("Failed to kick member", err)
	}

	return e.NoContent(http.StatusNoContent)
}
