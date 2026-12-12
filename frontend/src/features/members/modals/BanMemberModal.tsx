import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useBanMember } from "../hooks/useBans";
import type { ServerMember } from "@/lib/types";

export default function BanMemberModal({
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
  const banMember = useBanMember();
  const memberName = target.expand?.user?.name ?? "this member";

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={onClose}
      title={`Ban ${memberName}?`}
      description="They will be removed from this server and won't be able to rejoin."
      confirmLabel="Ban"
      isPending={banMember.isPending}
      onConfirm={() =>
        banMember.mutate(
          { serverId, userId: target.user },
          { onSuccess: onClose },
        )
      }
    />
  );
}
