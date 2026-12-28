import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/ui/ContextMenu";
import type { Server } from "@/lib/types";
import { Settings, Trash2, LogOut, Link } from "lucide-react";
import { useModalActions } from "@/app/modals/useModalStore";
import { useMyPerms } from "@/features/roles/hooks/usePermissions";
import { pb } from "@/lib/pocketbase";
import { toast } from "sonner";

export default function ServerContextMenu({
  server,
  children,
}: {
  server: Server;
  children: React.ReactNode;
}) {
  return (
    <ContextMenu content={<ServerMenuItems server={server} />}>
      {children}
    </ContextMenu>
  );
}

function ServerMenuItems({ server }: { server: Server }) {
  const { openModal } = useModalActions();
  const myPerms = useMyPerms(server.id);
  const isOwner = server.owner === pb.authStore.record?.id;

  const handleCopyInvite = () => {
    toast.success("Invite code copied to clipboard");
    navigator.clipboard.writeText(server.inviteCode);
  };

  return (
    <>
      <ContextMenuItem
        action={handleCopyInvite}
        Icon={Link}
        label="Copy invite code"
      />

      <ContextMenuItem
        action={() =>
          openModal({ type: "server", serverId: server.id, tab: "overview" })
        }
        Icon={Settings}
        label="Server settings"
        show={myPerms.ManageServer}
      />

      <ContextMenuSeparator
        show={myPerms.ManageServer || isOwner || !isOwner}
      />

      <ContextMenuItem
        action={() => openModal({ type: "deleteServer", serverId: server.id })}
        Icon={Trash2}
        label="Delete server"
        isDelete
        show={isOwner}
      />

      <ContextMenuItem
        action={() => openModal({ type: "leaveServer", serverId: server.id })}
        Icon={LogOut}
        label="Leave server"
        isDelete
        show={!isOwner}
      />
    </>
  );
}
