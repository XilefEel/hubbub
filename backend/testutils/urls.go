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
