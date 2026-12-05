import Dialog from "@/components/ui/Dialog";
import { useServerModal } from "./useServerModal";
import ServerForm from "../components/ServerForm";
import ServerSettings from "../components/ServerSettings";

export default function ServerModal() {
  const { isOpen, server, tab, setTab, closeModal, setIsOpen } =
    useServerModal();

  return (
    <Dialog
      title={server ? "Server settings" : "Create server"}
      open={isOpen}
      onOpenChange={setIsOpen}
      width={server ? "max-w-3xl" : "max-w-xl"}
    >
      {server ? (
        // edit server and roles
        <ServerSettings
          key={server.id}
          server={server}
          tab={tab}
          setTab={setTab}
          closeModal={closeModal}
        />
      ) : (
        // create server
        <ServerForm server={null} closeModal={closeModal} />
      )}
    </Dialog>
  );
}
