import { useModalStore } from "@/app/modals/useModalStore";
import { useShallow } from "zustand/react/shallow";

export const useKickMemberModal = () =>
  useModalStore(
    useShallow((s) => ({
      isOpen: s.isKickMemberOpen,
      target: s.target,
      serverId: s.kickServerId,
      setIsOpen: s.setKickMemberOpen,
      openModal: s.openKickMemberModal,
      closeModal: s.closeKickMemberModal,
    })),
  );
