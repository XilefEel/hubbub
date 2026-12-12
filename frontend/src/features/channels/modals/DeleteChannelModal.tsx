import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useDeleteChannel } from "../hooks/useChannels";

export default function DeleteChannelModal({
  channelId,
  isOpen,
  onClose,
}: {
  channelId: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const deleteChannel = useDeleteChannel();

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={onClose}
      title="Delete channel?"
      description="This will permanently delete the channel and all its messages."
      isPending={deleteChannel.isPending}
      onConfirm={() =>
        deleteChannel.mutate({ channelId }, { onSuccess: onClose })
      }
    />
  );
}
