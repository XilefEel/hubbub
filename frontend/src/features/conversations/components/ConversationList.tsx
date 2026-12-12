import { Plus } from "lucide-react";
import { useConversations } from "../hooks/useConversations";
import ConversationItem from "./ConversationItem";
import ConversationListSkeleton from "./ConversationListSkeleton";
import Tooltip from "@/components/ui/Tooltip";
import { useModalActions } from "@/app/modals/useModalStore";
import { isConversationHidden } from "../utils/conversation";
import { pb } from "@/lib/pocketbase";
import { useDmActiveCalls } from "@/features/voice/hooks/useVoiceParticipants";

export default function ConversationList() {
  const userId = pb.authStore.record?.id;
  const { data: conversations, isError, isLoading, error } = useConversations();
  const { data: voiceByDms } = useDmActiveCalls();

  const visible = conversations?.filter(
    (c) => !isConversationHidden(c, userId),
  );

  const { openModal } = useModalActions();

  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-muted-foreground flex flex-row px-2 text-xs font-semibold uppercase">
        <span>Direct Messages</span>

        <Tooltip content="Create Group">
          <button
            className="ml-auto"
            onClick={() => openModal({ type: "group", conversation: null })}
          >
            <Plus className="text-muted-foreground hover:text-primary size-4" />
          </button>
        </Tooltip>
      </h2>

      {isError ? (
        <p className="text-destructive text-sm">
          Failed to load conversations: {error.message}
        </p>
      ) : isLoading ? (
        <ConversationListSkeleton />
      ) : (
        visible?.map((c) => (
          <ConversationItem
            key={c.id}
            conversation={c}
            participants={voiceByDms?.get(c.id) ?? []}
          />
        ))
      )}
    </div>
  );
}
