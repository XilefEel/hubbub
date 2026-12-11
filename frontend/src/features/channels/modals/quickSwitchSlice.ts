import type { Slice } from "@/app/modals/useModalStore";

export type QuickSwitchSlice = {
  isQuickSwitchOpen: boolean;
  setQuickSwitchOpen: (isOpen: boolean) => void;
  openQuickSwitchModal: () => void;
  closeQuickSwitchModal: () => void;
};

export const quickSwitchSlice: Slice<QuickSwitchSlice> = (set) => ({
  isQuickSwitchOpen: false,
  setQuickSwitchOpen: (isOpen) => set({ isQuickSwitchOpen: isOpen }),
  openQuickSwitchModal: () => set({ isQuickSwitchOpen: true }),
  closeQuickSwitchModal: () => set({ isQuickSwitchOpen: false }),
});
