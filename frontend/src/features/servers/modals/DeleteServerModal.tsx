import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useDeleteServer } from "../hooks/useServers";

export default function DeleteServerModal({
  serverId,
  isOpen,
  onClose,
}: {
  serverId: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const deleteServer = useDeleteServer();

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={onClose}
      title="Delete server?"
      description="This will permanently delete the server and all its channels and messages."
      isPending={deleteServer.isPending}
      onConfirm={() => deleteServer.mutate(serverId, { onSuccess: onClose })}
    />
  );
}
