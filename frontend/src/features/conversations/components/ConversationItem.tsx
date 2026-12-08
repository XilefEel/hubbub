import { Link, useNavigate, useParams } from "@tanstack/react-router";
import type { Conversation, VoiceParticipant } from "@/lib/types";
import { pb } from "@/lib/pocketbase";
import {
  getConversationTitle,
  getOtherUsers,
  isConversationUnread,
} from "../utils/conversation";
import { cn } from "cn";
import ConversationAvatar from "./ConversationAvatar";
import ConversationContextMenu from "./ConversationContextMenu";
import { Phone, X } from "lucide-react";
import { useHideConversation } from "../hooks/useConversations";
import Tooltip from "@/components/ui/Tooltip";

export default function ConversationItem({
  conversation,
  participants,
}: {
  conversation: Conversation;
  participants: VoiceParticipant[];
}) {
  const navigate = useNavigate();
  const { conversationId: activeId } = useParams({ strict: false });

  const userId = pb.authStore.record?.id;

  const me = conversation.expand?.conversation_members_via_conversation?.find(
    (m) => m.user === userId,
  );

  const isOwner = !!me && conversation.owner === me.user;

  const unread = isConversationUnread(conversation, userId);
  const title = getConversationTitle(conversation, userId);
  const others = getOtherUsers(conversation, userId);

  const hideConversation = useHideConversation();

  const handleHideConversation = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!me) return;

    hideConversation.mutate(
      { memberId: me.id },
      {
        onSuccess: () => {
          if (activeId === conversation.id) navigate({ to: "/me" });
        },
      },
    );
  };

  return (
    <ConversationContextMenu conversation={conversation} isOwner={isOwner}>
      <Link
        to="/me/conversations/$conversationId"
        params={{ conversationId: conversation.id }}
        className={cn(
          "group relative flex w-full items-center gap-2 rounded px-2 py-1 text-sm transition-colors duration-100",
          "text-muted-foreground",
          "not-data-[status=active]:hover:bg-accent/50 not-data-[status=active]:hover:text-accent-foreground",
          "data-[status=active]:bg-accent data-[status=active]:text-foreground data-[status=active]:font-semibold",
        )}
      >
        {unread && (
          <span className="bg-primary absolute top-1/2 -left-0.5 h-4 w-1 -translate-y-1/2 rounded-full" />
        )}

        <ConversationAvatar
          users={others}
          isGroup={conversation.isGroup}
          size="size-8"
        />

        <span
          className={cn("min-w-0 flex-1 truncate", unread && "font-semibold")}
        >
          {title}
        </span>

        <div className="relative flex shrink-0 items-center justify-end">
          {participants.length > 0 && (
            <span className="bg-selected text-primary flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-xs font-medium transition-opacity duration-100 group-hover:opacity-0">
              <Phone className="size-3 shrink-0" />
              {participants.length}
            </span>
          )}

          <Tooltip content="Hide DM" side="right">
            <button
              onClick={handleHideConversation}
              className={cn(
                "opacity-0 transition-opacity duration-100 group-hover:opacity-100",
                participants.length > 0 &&
                  "absolute inset-y-0 right-0 flex items-center",
              )}
            >
              <X className="text-muted-foreground hover:text-foreground size-4 transition-colors duration-100" />
            </button>
          </Tooltip>
        </div>
      </Link>
    </ConversationContextMenu>
  );
}
