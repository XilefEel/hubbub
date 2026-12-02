package api

import (
	"hubbub/backend/membership"
	"hubbub/backend/permissions"
	"net/http"

	"github.com/pocketbase/pocketbase/core"
)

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
