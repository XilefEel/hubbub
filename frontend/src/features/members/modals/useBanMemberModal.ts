import { useModalStore } from "@/app/modals/useModalStore";
import { useShallow } from "zustand/react/shallow";

export const useBanMemberModal = () =>
  useModalStore(
    useShallow((s) => ({
      isOpen: s.isBanMemberOpen,
      target: s.banTarget,
      serverId: s.banServerId,
      setIsOpen: s.setBanMemberOpen,
      openModal: s.openBanMemberModal,
      closeModal: s.closeBanMemberModal,
    })),
  );
