import type { Slice } from "@/app/modals/useModalStore";
import type { ServerMember } from "@/lib/types";

export type KickMemberSlice = {
  isKickMemberOpen: boolean;
  target: ServerMember | null;
  kickServerId: string | null;

  setKickMemberOpen: (isOpen: boolean) => void;
  openKickMemberModal: (kickServerId: string, target: ServerMember) => void;
  closeKickMemberModal: () => void;
};

export const kickMemberSlice: Slice<KickMemberSlice> = (set) => ({
  isKickMemberOpen: false,
  target: null,
  kickServerId: null,

  setKickMemberOpen: (isOpen) => set({ isKickMemberOpen: isOpen }),
  openKickMemberModal: (kickServerId, target) =>
    set({ isKickMemberOpen: true, kickServerId, target }),
  closeKickMemberModal: () =>
    set({ isKickMemberOpen: false, kickServerId: null, target: null }),
});
