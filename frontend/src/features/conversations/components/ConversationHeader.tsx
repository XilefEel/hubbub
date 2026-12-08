import { PanelLeft, Video } from "lucide-react";
import type { Conversation, VoiceScope } from "@/lib/types";
import Tooltip from "@/components/ui/Tooltip";
import UserAvatar from "@/features/users/components/UserAvatar";
import { useJoinVoiceChannel } from "@/features/voice/hooks/useVoiceChannel";
import ConversationAvatar from "./ConversationAvatar";
import { pb } from "@/lib/pocketbase";
import { getOtherUsers, getConversationTitle } from "../utils/conversation";
import { useVoiceParticipants } from "@/features/voice/hooks/useVoiceParticipants";
import { useIsConversationsOpen, useUIActions } from "@/app/stores/useUIStore";

export default function ConversationHeader({
  conversation,
}: {
  conversation: Conversation;
}) {
  const me = pb.authStore.record?.id;
  const users = getOtherUsers(conversation, me);
  const title = getConversationTitle(conversation, me);

  const joinVoice = useJoinVoiceChannel();

  const scope: VoiceScope = {
    type: "conversation",
    id: conversation.id,
  };

  const { data: participants } = useVoiceParticipants(scope);
  const hasCall = !!participants?.length;

  const isConversationsOpen = useIsConversationsOpen();
  const { toggleConversations } = useUIActions();

  return (
    <div className="mb-2 flex items-center justify-between border-b pb-4">
      <div className="flex items-center gap-4 text-sm font-bold">
        {!isConversationsOpen && (
          <Tooltip content="Show Conversations">
            <button
              onClick={toggleConversations}
              className="hover:text-primary text-muted-foreground transition-colors duration-100"
            >
              <PanelLeft className="size-4 shrink-0" />
            </button>
          </Tooltip>
        )}

        <ConversationAvatar
          users={users}
          isGroup={conversation.isGroup}
          size="size-8"
        />

        <h1 className="font-semibold">{title}</h1>

        {conversation.isGroup && (
          <span className="text-muted-foreground text-xs">
            {users.length + 1} members
          </span>
        )}
      </div>

      {hasCall ? (
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {participants.map((p) => (
              <UserAvatar key={p.id} user={p.expand?.user} size="size-6" />
            ))}
          </div>

          <button
            onClick={() => joinVoice.mutate(scope)}
            disabled={joinVoice.isPending}
            className="bg-primary text-primary-foreground hover:bg-primary-hover flex items-center gap-1.5 rounded-lg px-3 py-1 text-sm font-medium transition-colors duration-100 disabled:opacity-50"
          >
            <span className="relative flex size-2">
              <span className="bg-primary-foreground absolute inline-flex size-full animate-ping rounded-full opacity-75" />
              <span className="bg-primary-foreground relative inline-flex size-2 rounded-full" />
            </span>
            Join call
          </button>
        </div>
      ) : (
        <Tooltip content="Start a call">
          <button
            onClick={() => joinVoice.mutate(scope)}
            disabled={joinVoice.isPending}
            className="hover:text-primary text-muted-foreground transition-colors duration-100 disabled:opacity-50"
          >
            <Video className="size-4 shrink-0" />
          </button>
        </Tooltip>
      )}
    </div>
  );
}
