import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useKickMember } from "../hooks/useServerMembers";
import type { ServerMember } from "@/lib/types";

export default function KickMemberModal({
  serverId,
  target,
  isOpen,
  onClose,
}: {
  serverId: string;
  target: ServerMember;
  isOpen: boolean;
  onClose: () => void;
}) {
  const kickMember = useKickMember();
  const memberName = target.expand?.user?.name ?? "this member";

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={onClose}
      title={`Kick ${memberName}?`}
      description="They will be removed from this server but can still rejoin again."
      confirmLabel="Kick"
      isPending={kickMember.isPending}
      onConfirm={() =>
        kickMember.mutate(
          { serverId, userId: target.user },
          { onSuccess: onClose },
        )
      }
    />
  );
}
