import { create } from "zustand";
import { persist } from "zustand/middleware";

type RecentChannel = {
  serverId: string;
  channelId: string;
  serverName: string;
  channelName: string;
};

type RecentChannelStore = {
  recent: RecentChannel[];
  visit: (channel: RecentChannel) => void;
};

export const useRecentChannelStore = create<RecentChannelStore>()(
  persist(
    (set) => ({
      recent: [],
      visit: (channel) =>
        set((s) => ({
          recent: [
            channel,
            ...s.recent.filter((r) => r.channelId !== channel.channelId),
          ].slice(0, 15),
        })),
    }),
    { name: "recent-channels" },
  ),
);

export const useRecentChannels = () => useRecentChannelStore((s) => s.recent);

export const useVisitChannel = () => useRecentChannelStore((s) => s.visit);
