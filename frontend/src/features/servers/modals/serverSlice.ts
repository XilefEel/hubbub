import type { Slice } from "@/app/modals/useModalStore";
import type { Server } from "@/lib/types";

export type TabId = "overview" | "roles" | "bans";

export type ServerSlice = {
  isServerOpen: boolean;
  serverModalServer: Server | null;
  serverModalTab: TabId;
  setServerOpen: (isOpen: boolean) => void;
  openCreateServerModal: () => void;
  openEditServerModal: (server: Server, tab?: TabId) => void;
  setServerModalTab: (tab: TabId) => void;
  closeServerModal: () => void;
};

export const serverSlice: Slice<ServerSlice> = (set) => ({
  isServerOpen: false,
  serverModalServer: null,
  serverModalTab: "overview",
  setServerOpen: (isOpen) => set({ isServerOpen: isOpen }),
  openCreateServerModal: () =>
    set({
      isServerOpen: true,
      serverModalServer: null,
      serverModalTab: "overview",
    }),
  openEditServerModal: (server, tab = "overview") =>
    set({ isServerOpen: true, serverModalServer: server, serverModalTab: tab }),
  setServerModalTab: (tab) => set({ serverModalTab: tab }),
  closeServerModal: () => set({ isServerOpen: false }),
});
