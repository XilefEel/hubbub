import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useBanMemberModal } from "./useBanMemberModal";
import { useBanMember } from "../hooks/useServerMembers";

export default function BanMemberModal() {
  const { isOpen, target, serverId, setIsOpen, closeModal } =
    useBanMemberModal();

  const banMember = useBanMember();
  const memberName = target?.expand?.user?.name ?? "this member";

  if (!target || !serverId) return null;

  return (
    <ConfirmDialog
      open={isOpen}
      onOpenChange={setIsOpen}
      title={`Ban ${memberName}?`}
      description="They will be removed from this server and won't be able to rejoin."
      confirmLabel="Ban"
      isPending={banMember.isPending}
      onConfirm={() =>
        banMember.mutate(
          { serverId, userId: target.user },
          { onSuccess: closeModal },
        )
      }
    />
  );
}
