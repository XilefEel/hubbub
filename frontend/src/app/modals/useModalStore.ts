import { create } from "zustand";
import type { Conversation, Server, ServerMember } from "@/lib/types";
import { useShallow } from "zustand/react/shallow";

export type ServerTab = "overview" | "roles" | "bans";

export type ActiveModal =
  | { type: "server"; server: Server | null; tab: ServerTab }
  | { type: "joinServer" }
  | { type: "leaveServer"; serverId: string }
  | { type: "deleteServer"; serverId: string }
  | { type: "createChannel"; serverId: string }
  | { type: "editChannel"; channelId: string; channelName: string }
  | { type: "deleteChannel"; channelId: string }
  | { type: "quickSwitch" }
  | { type: "deleteMessage"; messageId: string }
  | { type: "settings" }
  | { type: "updateUsername" }
  | { type: "changePassword" }
  | { type: "group"; conversation: Conversation | null }
  | { type: "kickMember"; serverId: string; target: ServerMember }
  | { type: "banMember"; serverId: string; target: ServerMember };

export type ModalEntry = { id: string; modal: ActiveModal; isOpen: boolean };

const EXIT_MS = 200; // Time in ms to wait before removing a closed modal from the stack

type ModalStore = {
  stack: ModalEntry[];
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  closeAllModals: () => void;
  setServerModalTab: (tab: ServerTab) => void;
};

export const useModalStore = create<ModalStore>((set, get) => {
  const removeLater = (ids: string[]) =>
    setTimeout(
      () => set((s) => ({ stack: s.stack.filter((e) => !ids.includes(e.id)) })),
      EXIT_MS,
    );

  const topOpen = () => get().stack.findLast((e) => e.isOpen);

  return {
    stack: [],

    openModal: (modal) =>
      set((s) => ({
        stack: [...s.stack, { id: crypto.randomUUID(), modal, isOpen: true }],
      })),

    closeModal: () => {
      const target = topOpen();
      if (!target) return;

      set((s) => ({
        stack: s.stack.map((e) =>
          e.id === target.id ? { ...e, isOpen: false } : e,
        ),
      }));
      removeLater([target.id]);
    },

    closeAllModals: () => {
      const ids = get()
        .stack.filter((e) => e.isOpen)
        .map((e) => e.id);

      set((s) => ({ stack: s.stack.map((e) => ({ ...e, isOpen: false })) }));
      removeLater(ids);
    },

    setServerModalTab: (tab) => {
      const target = topOpen();
      if (!target || target.modal.type !== "server") return;

      set((s) => ({
        stack: s.stack.map((e) =>
          e.id === target.id && e.modal.type === "server"
            ? { ...e, modal: { ...e.modal, tab } }
            : e,
        ),
      }));
    },
  };
});

export const useModalStack = () => useModalStore((s) => s.stack);

export const useModalActions = () =>
  useModalStore(
    useShallow((s) => ({
      openModal: s.openModal,
      closeModal: s.closeModal,
      closeAllModals: s.closeAllModals,
      setServerModalTab: s.setServerModalTab,
    })),
  );
