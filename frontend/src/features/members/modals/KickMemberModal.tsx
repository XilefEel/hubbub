import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useKickMemberModal } from "./useKickMemberModal";
import { useKickMember } from "../hooks/useServerMembers";

export default function KickMemberModal() {
  const { isOpen, target, serverId, setIsOpen, closeModal } =
    useKickMemberModal();

  const kickMember = useKickMember();
  const memberName = target?.expand?.user?.name ?? "this member";

  if (!target || !serverId) return null;

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={setIsOpen}
      title={`Kick ${memberName}?`}
      description="They will be removed from this server but can still rejoin again."
      confirmLabel="Kick"
      isPending={kickMember.isPending}
      onConfirm={() =>
        kickMember.mutate(
          { serverId, userId: target.user },
          { onSuccess: closeModal },
        )
      }
    />
  );
}
