import ChannelEmpty from "@/features/channels/components/ChannelEmpty";
import ChannelHeader from "@/features/channels/components/ChannelHeader";
import ChannelPageSkeleton from "@/features/channels/components/ChannelPageSkeleton";
import {
  channelDetailOptions,
  useChannelDetail,
} from "@/features/channels/hooks/useChannels";
import { useTypingIndicator } from "@/features/messages/hooks/useTypingIndicator";
import { useServerMembers } from "@/features/members/hooks/useServerMembers";
import MessageInput from "@/features/messages/components/MessageInput";
import MessageList from "@/features/messages/components/MessageList";
import MessagesSkeleton from "@/features/messages/components/MessagesSkeleton";
import TypingIndicator from "@/features/messages/components/TypingIndicator";
import {
  useMessages,
  useMessagesSubscription,
} from "@/features/messages/hooks/useMessages";
import VoiceChannel from "@/features/voice/components/VoiceChannel";
import type { Message, MessageScope } from "@/lib/types";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useChannelReadMarker } from "@/features/messages/hooks/useReadMarker";
import { useReactionsSubscription } from "@/features/messages/hooks/useReactions";
import { queryClient } from "@/main";
import { isNotFoundError } from "@/lib/utils";
import { useMyPerms } from "@/features/roles/hooks/usePermissions";
import { useServerDetail } from "@/features/servers/hooks/useServers";
import { useVisitChannel } from "@/features/channels/stores/useRecentChannelStore";

export const Route = createFileRoute("/servers/$serverId/channels/$channelId")({
  loader: async ({ params }) => {
    const { serverId, channelId } = params;

    try {
      const channel = await queryClient.query(channelDetailOptions(channelId));

      if (channel.server !== serverId) {
        throw redirect({
          to: "/servers/$serverId",
          params: { serverId },
          replace: true,
        });
      }
    } catch (err) {
      if (isNotFoundError(err)) {
        throw redirect({
          to: "/servers/$serverId",
          params: { serverId },
          replace: true,
        });
      }
      throw err;
    }
  },
  component: ChannelPage,
});

function ChannelPage() {
  const { serverId, channelId } = Route.useParams();

  const scope: MessageScope = {
    type: "channel",
    id: channelId,
  };

  const {
    data: channel,
    isLoading: channelLoading,
    isError: channelIsError,
    error: channelError,
  } = useChannelDetail(channelId, serverId);

  const { data: members } = useServerMembers(serverId);

  const {
    data: messages,
    isLoading: messagesLoading,
    isError: messagesIsError,
    error: messagesError,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useMessages(scope);

  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const typingNames = useTypingIndicator(scope, members);
  const readMarker = useChannelReadMarker(channelId);

  useMessagesSubscription(scope);
  useReactionsSubscription(scope);

  const myPerms = useMyPerms(serverId);
  const { data: server } = useServerDetail(serverId);
  const visit = useVisitChannel();

  useEffect(() => {
    if (!server?.name || !channel?.name || channel.type !== "text") return;
    visit({
      serverId,
      channelId,
      serverName: server.name,
      channelName: channel.name,
    });
  }, [server?.name, channel?.name, channel?.type, serverId, channelId, visit]);

  if (channelLoading) return <ChannelPageSkeleton />;

  if (channelIsError)
    return (
      <p className="h-full bg-background p-8 text-destructive">
        Channel not found or access denied: {channelError.message}
      </p>
    );

  if (!channel) return null;

  if (channel.type === "text")
    return (
      <div className="mx-auto flex h-full max-w-3xl flex-col p-4 text-foreground">
        <ChannelHeader channel={channel} />

        {messagesIsError ? (
          <p className="text-destructive">
            Error loading messages: {messagesError.message}
          </p>
        ) : messagesLoading ? (
          <MessagesSkeleton />
        ) : (
          <MessageList
            messages={messages}
            scope={scope}
            readMarker={readMarker}
            onReply={setReplyingTo}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            fetchNextPage={fetchNextPage}
            canManageMessages={myPerms.ManageMessages}
            emptyState={<ChannelEmpty channelName={channel.name} />}
          />
        )}

        <TypingIndicator typingNames={typingNames} />

        <MessageInput
          members={members}
          replyingTo={replyingTo}
          scope={scope}
          onCancelReply={() => setReplyingTo(null)}
        />
      </div>
    );

  return <VoiceChannel channel={channel} />;
}
