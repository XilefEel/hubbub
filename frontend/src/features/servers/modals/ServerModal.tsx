import Dialog from "@/components/ui/Dialog";
import ServerForm from "../components/ServerForm";
import ServerSettings from "../components/ServerSettings";
import type { Server } from "@/lib/types";
import type { ServerTab } from "@/app/modals/useModalStore";

export default function ServerModal({
  server,
  tab,
  setTab,
  isOpen,
  onClose,
}: {
  server: Server | null;
  tab: ServerTab;
  setTab: (tab: ServerTab) => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog
      title={server ? "Server settings" : "Create server"}
      open={isOpen}
      onOpenChange={onClose}
      width={server ? "max-w-3xl" : "max-w-xl"}
    >
      {server ? (
        // edit server and roles
        <ServerSettings
          key={server.id}
          server={server}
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
