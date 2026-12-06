import { useServerId, useServers } from "../hooks/useServers";
import { Compass, Plus, Settings } from "lucide-react";
import { cn } from "cn";
import ServerSkeleton from "./ServerSkeleton";
import { useSettingsModal } from "@/features/settings/modals/useSettingsModal";
import { useJoinServerModal } from "../modals/useJoinServerModal";
import { useUnreadConversations } from "@/features/conversations/hooks/useConversations";
import { useEffect } from "react";
import ServerItem from "./ServerItem";
import ServerRailButton from "./ServerRailButton";
import HomeItem from "./HomeItem";
import { useServerUnreads } from "../hooks/useServerReads";
import { useServerModal } from "../modals/useServerModal";

export default function ServerRail() {
  const serverId = useServerId();

  const { data: servers, isLoading, isError, error } = useServers();
  const { openCreate } = useServerModal();
  const { openModal: openJoin } = useJoinServerModal();
  const { openModal: openSettings } = useSettingsModal();

  const unread = useUnreadConversations();
  const serverUnreads = useServerUnreads();
  const count = unread.length;

  useEffect(() => {
    document.title = count > 0 ? `(${count}) Hubbub` : "Hubbub";
  }, [count]);

  return (
    <nav className="bg-sidebar flex h-full w-16 shrink-0 flex-col items-center gap-2 overflow-y-auto border-r py-3">
      <HomeItem active={serverId === undefined} unread={count} />

      <div className="w-12 border-t" />

      {isError ? (
        <p className="bg-background text-destructive-text h-full w-16">
          Failed to load servers: {error.message}
        </p>
      ) : isLoading ? (
        <ServerSkeleton />
      ) : (
        <div className="flex w-full flex-col items-center gap-2 overflow-y-auto py-2">
          {servers?.map((server) => (
            <ServerItem
              key={server.id}
              server={server}
              selectedServerId={serverId ?? ""}
              unreads={serverUnreads?.get(server.id)}
            />
          ))}
        </div>
      )}

      <div className="mt-auto w-12 border-t" />

      <ServerRailButton
        label="Create server"
        Icon={Plus}
        onClick={openCreate}
      />

      <ServerRailButton label="Join server" Icon={Compass} onClick={openJoin} />

      <ServerRailButton
        label="Settings"
        Icon={Settings}
        onClick={openSettings}
      />
    </nav>
  );
}
