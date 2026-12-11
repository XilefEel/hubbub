import { useModalStore } from "@/app/modals/useModalStore";
import { useShallow } from "zustand/react/shallow";

export const useQuickSwitchModal = () =>
  useModalStore(
    useShallow((s) => ({
      isOpen: s.isQuickSwitchOpen,
      setIsOpen: s.setQuickSwitchOpen,
      openModal: s.openQuickSwitchModal,
      closeModal: s.closeQuickSwitchModal,
    })),
  );
