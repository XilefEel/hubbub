import { useEffect } from "react";
import {
  useModalActions,
  useModalStack,
  useModalStore,
  type ModalEntry,
} from "./useModalStore";
import CreateChannelModal from "@/features/channels/modals/CreateChannelModal";
import DeleteChannelModal from "@/features/channels/modals/DeleteChannelModal";
import EditChannelModal from "@/features/channels/modals/EditChannelModal";
import QuickSwitchModal from "@/features/channels/modals/QuickSwitchModal";
import GroupModal from "@/features/conversations/modals/GroupModal";
import BanMemberModal from "@/features/members/modals/BanMemberModal";
import KickMemberModal from "@/features/members/modals/KickMemberModal";
import DeleteMessageModal from "@/features/messages/modals/DeleteMessageModal";
import DeleteServerModal from "@/features/servers/modals/DeleteServerModal";
import JoinServerModal from "@/features/servers/modals/JoinServerModal";
import ServerModal from "@/features/servers/modals/ServerModal";
import ChangePasswordModal from "@/features/settings/modals/ChangePasswordModal";
import SettingsModal from "@/features/settings/modals/SettingsModal";
import UpdateUsernameModal from "@/features/settings/modals/UpdateUsernameModal";
import LeaveServerModal from "@/features/servers/modals/LeaveServerModal";

export default function GlobalModals() {
  const stack = useModalStack();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "k" || !(e.metaKey || e.ctrlKey)) return;

      e.preventDefault();
      const { stack, closeModal, openModal } = useModalStore.getState();
      const top = stack.findLast((e) => e.isOpen);

      if (top?.modal.type === "quickSwitch") {
        closeModal();
      } else {
        openModal({ type: "quickSwitch" });
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {stack.map(({ id, modal, isOpen }) => (
        <ModalSwitch key={id} modal={modal} isOpen={isOpen} />
      ))}
    </>
  );
}

function ModalSwitch({
  modal,
  isOpen,
}: {
  modal: ModalEntry["modal"];
  isOpen: boolean;
}) {
  const { closeModal, setServerModalTab } = useModalActions();

  switch (modal.type) {
    case "server":
      return (
        <ServerModal
          key={modal.serverId ?? "create"}
          serverId={modal.serverId}
          tab={modal.tab}
          setTab={setServerModalTab}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "joinServer":
      return <JoinServerModal isOpen={isOpen} onClose={closeModal} />;
    case "leaveServer":
      return (
        <LeaveServerModal
          serverId={modal.serverId}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "deleteServer":
      return (
        <DeleteServerModal
          serverId={modal.serverId}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "createChannel":
      return (
        <CreateChannelModal
          serverId={modal.serverId}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "editChannel":
      return (
        <EditChannelModal
          channelId={modal.channelId}
          channelName={modal.channelName}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "deleteChannel":
      return (
        <DeleteChannelModal
          channelId={modal.channelId}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "quickSwitch":
      return <QuickSwitchModal isOpen={isOpen} onClose={closeModal} />;
    case "deleteMessage":
      return (
        <DeleteMessageModal
          messageId={modal.messageId}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "settings":
      return <SettingsModal isOpen={isOpen} onClose={closeModal} />;
    case "updateUsername":
      return <UpdateUsernameModal isOpen={isOpen} onClose={closeModal} />;
    case "changePassword":
      return <ChangePasswordModal isOpen={isOpen} onClose={closeModal} />;
    case "group":
      return (
        <GroupModal
          conversation={modal.conversation}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "kickMember":
      return (
        <KickMemberModal
          serverId={modal.serverId}
          target={modal.target}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
    case "banMember":
      return (
        <BanMemberModal
          serverId={modal.serverId}
          target={modal.target}
          isOpen={isOpen}
          onClose={closeModal}
        />
      );
  }
}
