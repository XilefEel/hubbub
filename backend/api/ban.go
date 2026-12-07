package api

import (
	"hubbub/backend/collections"
	"hubbub/backend/membership"
	"hubbub/backend/permissions"
	"net/http"

	"github.com/pocketbase/dbx"
	"github.com/pocketbase/pocketbase/core"
)

func banMemberHandler(e *core.RequestEvent) error {
	server, actor, err := getServerAndActor(e)
	if err != nil {
		return err
	}

	if !permissions.Can(e.App, server, actor, permissions.BanMembers) {
		return e.ForbiddenError("You don't have permission to ban members", nil)
	}

	target, err := membership.Find(e.App, server.Id, e.Request.PathValue("userId"))
	if err != nil {
		return e.NotFoundError("Member not found", nil)
	}
	if target.GetString("user") == server.GetString("owner") {
		return e.ForbiddenError("The server owner can't be banned", nil)
	}

	actorRank := permissions.MemberRank(e.App, server, actor)
	targetRank := permissions.MemberRank(e.App, server, target)
	if !permissions.Outranks(actorRank, targetRank) {
		return e.ForbiddenError("That member is equal or higher than you", nil)
	}

	bans, err := e.App.FindCollectionByNameOrId(collections.ServerBans)
	if err != nil {
		return err
	}

	err = e.App.RunInTransaction(func(tx core.App) error {
		ban := core.NewRecord(bans)
		ban.Set("server", server.Id)
		ban.Set("user", target.GetString("user"))
		ban.Set("bannedBy", actor.GetString("user"))
		if err := tx.Save(ban); err != nil {
			return err
		}
		return tx.Delete(target)
	})
	if err != nil {
		return e.InternalServerError("Failed to ban member", err)
	}

	return e.NoContent(http.StatusNoContent)
}

func listBansHandler(e *core.RequestEvent) error {
	server, actor, err := getServerAndActor(e)
	if err != nil {
		return err
	}

	if !permissions.Can(e.App, server, actor, permissions.BanMembers) {
		return e.ForbiddenError("You don't have permission to view bans", nil)
	}

	bans, err := e.App.FindRecordsByFilter(
		collections.ServerBans,
		"server = {:server}",
		"-created",
		0,
		0,
		dbx.Params{"server": server.Id},
	)
	if err != nil {
		return e.InternalServerError("Failed to load bans", err)
	}

	if errs := e.App.ExpandRecords(bans, []string{"user", "bannedBy"}, nil); len(errs) > 0 {
		return e.InternalServerError("Failed to load bans", nil)
	}

	return e.JSON(http.StatusOK, bans)
}

func unbanMemberHandler(e *core.RequestEvent) error {
	server, actor, err := getServerAndActor(e)
	if err != nil {
		return err
	}

	if !permissions.Can(e.App, server, actor, permissions.BanMembers) {
		return e.ForbiddenError("You don't have permission to unban members", nil)
	}

	ban, err := e.App.FindFirstRecordByFilter(
		collections.ServerBans,
		"server = {:server} && user = {:user}",
		dbx.Params{
			"server": server.Id,
			"user":   e.Request.PathValue("userId"),
		},
	)
	if err != nil {
		return e.NotFoundError("Ban not found", nil)
	}

	if err := e.App.Delete(ban); err != nil {
		return e.InternalServerError("Failed to unban member", err)
	}

	return e.NoContent(http.StatusNoContent)
}

func IsBanned(app core.App, serverId string, userId string) bool {
	_, err := app.FindFirstRecordByFilter(
		collections.ServerBans,
		"server = {:server} && user = {:user}",
		dbx.Params{"server": serverId, "user": userId},
	)
	return err == nil
}
