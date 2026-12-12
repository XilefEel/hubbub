import CreateGroupForm from "../components/CreateGroupForm";
import EditGroupForm from "../components/EditGroupForm";
import Dialog from "@/components/ui/Dialog";
import type { Conversation } from "@/lib/types";

export default function GroupModal({
  conversation,
  isOpen,
  onClose,
}: {
  conversation: Conversation | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const isEdit = conversation?.isGroup === true;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={onClose}
      title={isEdit ? "Edit Group" : "Create Group"}
    >
      {isEdit ? (
        <EditGroupForm
          key={conversation.id}
          conversation={conversation}
          onDone={onClose}
        />
      ) : (
        <CreateGroupForm key={conversation?.id ?? "new"} onDone={onClose} />
      )}
    </Dialog>
  );
}
