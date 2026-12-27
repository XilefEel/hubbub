import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useLeaveServer } from "../hooks/useServers";

export default function LeaveServerModal({
  serverId,
  isOpen,
  onClose,
}: {
  serverId: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const leaveServer = useLeaveServer();

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={onClose}
      title="Leave server?"
      description="You can rejoin anytime using the invite code."
      isPending={leaveServer.isPending}
      confirmLabel="Leave"
      onConfirm={() => leaveServer.mutate(serverId, { onSuccess: onClose })}
    />
  );
}
