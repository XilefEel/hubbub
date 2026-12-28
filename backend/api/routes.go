package api

import (
	"github.com/pocketbase/pocketbase/apis"
	"github.com/pocketbase/pocketbase/core"
)

func RegisterRoutes(se *core.ServeEvent) {
	se.Router.POST("/api/servers/join", joinServerHandler).Bind(apis.RequireAuth())
	se.Router.POST("/api/servers/{serverId}/invite", regenerateInvite).Bind(apis.RequireAuth())

	se.Router.DELETE("/api/servers/{serverId}/members/{userId}", kickMemberHandler).Bind(apis.RequireAuth())

	se.Router.POST("/api/servers/{serverId}/roles", createRoleHandler).Bind(apis.RequireAuth())
	se.Router.PUT("/api/servers/{serverId}/roles/reorder", reorderRolesHandler).Bind(apis.RequireAuth())
	se.Router.PATCH("/api/servers/{serverId}/roles/{roleId}", updateRoleHandler).Bind(apis.RequireAuth())
	se.Router.POST("/api/servers/{serverId}/members/{userId}/roles/{roleId}", addMemberRoleHandler).Bind(apis.RequireAuth())
	se.Router.DELETE("/api/servers/{serverId}/members/{userId}/roles/{roleId}", removeMemberRoleHandler).Bind(apis.RequireAuth())

	se.Router.GET("/api/servers/{serverId}/bans", listBansHandler).Bind(apis.RequireAuth())
	se.Router.POST("/api/servers/{serverId}/bans/{userId}", banMemberHandler).Bind(apis.RequireAuth())
	se.Router.DELETE("/api/servers/{serverId}/bans/{userId}", unbanMemberHandler).Bind(apis.RequireAuth())

	se.Router.POST("/api/channels/{channelId}/typing", channelTypingHandler).Bind(apis.RequireAuth())

	se.Router.POST("/api/conversations/{conversationId}/typing", conversationTypingHandler).Bind(apis.RequireAuth())

	se.Router.POST("/api/presence/heartbeat", heartbeatHandler).Bind(apis.RequireAuth())

	se.Router.POST("/api/voice/token", voiceTokenHandler).Bind(apis.RequireAuth())
	se.Router.POST("/api/voice/webhook", voiceWebhookHandler)

	se.Router.POST("/api/dms/open", openDmsHandler).Bind(apis.RequireAuth())
	se.Router.POST("/api/dms/group", createGroupHandler).Bind(apis.RequireAuth())
	se.Router.PATCH("/api/dms/group/{id}", editGroupHandler).Bind(apis.RequireAuth())

	se.Router.GET("/api/mutual/{targetId}", mutualsHandler).Bind(apis.RequireAuth())
}
