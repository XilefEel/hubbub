package testutils

const (
	UsersURL               = "/api/collections/users/records"
	ServersURL             = "/api/collections/servers/records"
	ServerMembersURL       = "/api/collections/server_members/records"
	ChannelsURL            = "/api/collections/channels/records"
	MessagesURL            = "/api/collections/messages/records"
	FriendshipsURL         = "/api/collections/friendships/records"
	ConversationsURL       = "/api/collections/conversations/records"
	ConversationMembersURL = "/api/collections/conversation_members/records"
	VoiceParticipantsURL   = "/api/collections/voice_participants/records"
	JoinServerURL          = "/api/servers/join"
	OpenDmURL              = "/api/dms/open"
	GroupDmURL             = "/api/dms/group"
	HeartbeatURL           = "/api/presence/heartbeat"
	VoiceTokenURL          = "/api/voice/token"
)

func ChannelTypingURL(channelID string) string {
	return "/api/channels/" + channelID + "/typing"
}

func ConversationTypingURL(conversationID string) string {
	return "/api/conversations/" + conversationID + "/typing"
}

func RolesURL(serverID string) string {
	return "/api/servers/" + serverID + "/roles"
}

func RoleURL(serverID, roleID string) string {
	return RolesURL(serverID) + "/" + roleID
}

func ReorderURL(serverID string) string {
	return RolesURL(serverID) + "/reorder"
}

func MemberRoleURL(serverID, userID, roleID string) string {
	return "/api/servers/" + serverID + "/members/" + userID + "/roles/" + roleID
}

func KickURL(serverID, userID string) string {
	return "/api/servers/" + serverID + "/members/" + userID
}

func BansURL(serverID string) string {
	return "/api/servers/" + serverID + "/bans"
}

func BanURL(serverID, userID string) string {
	return BansURL(serverID) + "/" + userID
}
