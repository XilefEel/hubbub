import Dialog from "@/components/ui/Dialog";
import ServerForm from "../components/ServerForm";
import ServerSettings from "../components/ServerSettings";
import type { ServerTab } from "@/app/modals/useModalStore";

export default function ServerModal({
  serverId,
  tab,
  setTab,
  isOpen,
  onClose,
}: {
  serverId: string | null;
  tab: ServerTab;
  setTab: (tab: ServerTab) => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  console.log(
    "ServerModal rendered with serverId:",
    serverId,
    "tab:",
    tab,
    "isOpen:",
    isOpen,
  );

  return (
    <Dialog
      title={serverId ? "Server settings" : "Create server"}
      open={isOpen}
      onOpenChange={onClose}
      width={serverId ? "max-w-3xl" : "max-w-xl"}
    >
      {serverId ? (
        // edit server and roles
        <ServerSettings
          key={serverId}
          serverId={serverId}
          tab={tab}
          setTab={setTab}
          closeModal={onClose}
        />
      ) : (
        // create server
        <ServerForm server={null} closeModal={onClose} />
      )}
    </Dialog>
  );
}
