import { FONTS, type FontId } from "@/lib/fonts";
import { type ThemeId, THEMES } from "@/lib/themes";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

type Mode = "light" | "dark";

function safeSet(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function getInitialMode(): Mode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getInitialTheme(): ThemeId {
  const theme = document.documentElement.dataset.theme;
  return THEMES.some((t) => t.id === theme) ? (theme as ThemeId) : "default";
}

function getInitialFont(): FontId {
  const font = document.documentElement.dataset.font;
  return FONTS.some((f) => f.id === font) ? (font as FontId) : "default";
}

type UIStore = {
  isChannelsOpen: boolean | null;
  isMembersOpen: boolean | null;
  isConversationsOpen: boolean | null;
  mode: Mode;
  theme: ThemeId;
  font: FontId;

  setIsChannelsOpen: (isOpen: boolean | null) => void;
  setIsMembersOpen: (isOpen: boolean | null) => void;
  setIsConversationsOpen: (isOpen: boolean | null) => void;

  toggleChannels: () => void;
  toggleMembers: () => void;
  toggleConversations: () => void;
  toggleMode: () => void;

  setTheme: (id: ThemeId) => void;
  setFont: (id: FontId) => void;
};

const useUIStore = create<UIStore>((set, get) => ({
  isChannelsOpen: null,
  isMembersOpen: null,
  isConversationsOpen: null,
  mode: getInitialMode(),
  theme: getInitialTheme(),
  font: getInitialFont(),

  setIsChannelsOpen: (isOpen) => set({ isChannelsOpen: isOpen }),
  setIsMembersOpen: (isOpen) => set({ isMembersOpen: isOpen }),
  setIsConversationsOpen: (isOpen) => set({ isConversationsOpen: isOpen }),

  toggleChannels: () => set((s) => ({ isChannelsOpen: !s.isChannelsOpen })),
  toggleMembers: () => set((s) => ({ isMembersOpen: !s.isMembersOpen })),
  toggleConversations: () =>
    set((s) => ({ isConversationsOpen: !s.isConversationsOpen })),

  toggleMode: () => {
    const next = get().mode === "light" ? "dark" : "light";
    safeSet("mode", next);
    document.documentElement.classList.toggle("dark", next === "dark");
    set({ mode: next });
  },

  setTheme: (id) => {
    const root = document.documentElement;
    if (id === "default") delete root.dataset.theme;
    else root.dataset.theme = id;
    safeSet("theme", id === "default" ? null : id);
    set({ theme: id });
  },

  setFont: (id) => {
    const root = document.documentElement;
    if (id === "default") delete root.dataset.font;
    else root.dataset.font = id;
    safeSet("font", id === "default" ? null : id);
    set({ font: id });
  },
}));

export const useIsChannelsOpen = () => useUIStore((s) => s.isChannelsOpen);

export const useIsMembersOpen = () => useUIStore((s) => s.isMembersOpen);

export const useIsConversationsOpen = () =>
  useUIStore((s) => s.isConversationsOpen);

export const useMode = () => useUIStore((s) => s.mode);

export const useTheme = () => useUIStore((s) => s.theme);

export const useFont = () => useUIStore((s) => s.font);

export const useUIActions = () =>
  useUIStore(
    useShallow((s) => ({
      setIsChannelsOpen: s.setIsChannelsOpen,
      setIsMembersOpen: s.setIsMembersOpen,
      setIsConversationsOpen: s.setIsConversationsOpen,
      toggleChannels: s.toggleChannels,
      toggleMembers: s.toggleMembers,
      toggleConversations: s.toggleConversations,
      toggleMode: s.toggleMode,
      setTheme: s.setTheme,
      setFont: s.setFont,
    })),
  );
