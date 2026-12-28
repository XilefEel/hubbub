package api

import (
	"hubbub/backend/collections"
	"hubbub/backend/hooks"
	"hubbub/backend/membership"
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

	cleanInviteCode := strings.ToLower(strings.TrimSpace(body.InviteCode))

	server, err := e.App.FindFirstRecordByFilter(
		collections.Servers,
		"inviteCode = {:code}",
		dbx.Params{"code": cleanInviteCode},
	)
	if err != nil {
		return e.NotFoundError("Server not found", err)
	}

	if IsBanned(e.App, server.Id, e.Auth.Id) {
		return e.ForbiddenError("You are banned from this server", nil)
	}

	existing, _ := membership.Find(e.App, server.Id, e.Auth.Id)
	if existing != nil {
		return e.BadRequestError("You are already a member of this server", nil)
	}

	collection, err := e.App.FindCollectionByNameOrId(collections.ServerMembers)
	if err != nil {
		return e.InternalServerError("Failed to join server", err)
	}

	member := core.NewRecord(collection)
	member.Set("server", server.Id)
	member.Set("user", e.Auth.Id)

	if err := e.App.Save(member); err != nil {
		return e.InternalServerError("Failed to join server", err)
	}

	return e.JSON(http.StatusOK, map[string]any{
		"message":  "Successfully joined the server",
		"serverId": server.Id,
	})
}

func regenerateInvite(e *core.RequestEvent) error {
	serverId := e.Request.PathValue("serverId")
	server, err := e.App.FindRecordById(collections.Servers, serverId)
	if err != nil {
		return e.NotFoundError("Server not found", err)
	}

	if server.GetString("owner") != e.Auth.Id {
		return e.ForbiddenError("You are not the owner of this server", nil)
	}

	server.Set("inviteCode", hooks.NewInviteCode())
	if err := e.App.Save(server); err != nil {
		return e.InternalServerError("Failed to regenerate invite code", err)
	}

	return e.JSON(http.StatusOK, map[string]string{
		"inviteCode": server.GetString("inviteCode"),
	})
}
