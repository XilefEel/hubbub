import type { Slice } from "@/app/modals/useModalStore";
import type { ServerMember } from "@/lib/types";

export type BanMemberSlice = {
  isBanMemberOpen: boolean;
  banTarget: ServerMember | null;
  banServerId: string | null;

  setBanMemberOpen: (isOpen: boolean) => void;
  openBanMemberModal: (serverId: string, target: ServerMember) => void;
  closeBanMemberModal: () => void;
};

export const banMemberSlice: Slice<BanMemberSlice> = (set) => ({
  isBanMemberOpen: false,
  banTarget: null,
  banServerId: null,

  setBanMemberOpen: (isOpen) => set({ isBanMemberOpen: isOpen }),
  openBanMemberModal: (banServerId, banTarget) =>
    set({ isBanMemberOpen: true, banServerId, banTarget }),
  closeBanMemberModal: () =>
    set({ isBanMemberOpen: false, banServerId: null, banTarget: null }),
});
