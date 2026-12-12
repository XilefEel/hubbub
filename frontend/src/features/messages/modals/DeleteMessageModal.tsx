import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useDeleteMessage } from "../hooks/useMessages";

export default function DeleteMessageModal({
  messageId,
  isOpen,
  onClose,
}: {
  messageId: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const deleteMessage = useDeleteMessage();

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={onClose}
      title="Delete message?"
      description="This action cannot be undone."
      isPending={deleteMessage.isPending}
      onConfirm={() => deleteMessage.mutate(messageId, { onSuccess: onClose })}
    />
  );
}
