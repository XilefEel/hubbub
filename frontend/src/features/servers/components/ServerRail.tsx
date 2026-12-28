import { useServerId, useServers } from "../hooks/useServers";
import { Compass, Plus, Settings } from "lucide-react";
import ServerSkeleton from "./ServerSkeleton";
import { useModalActions } from "@/app/modals/useModalStore";
import { useUnreadConversations } from "@/features/conversations/hooks/useConversations";
import { useEffect } from "react";
import ServerItem from "./ServerItem";
import ServerRailButton from "./ServerRailButton";
import HomeItem from "./HomeItem";
import { useServerUnreads } from "../hooks/useServerReads";

export default function ServerRail() {
  const serverId = useServerId();

  const { data: servers, isLoading, isError, error } = useServers();
  const { openModal } = useModalActions();

  const unread = useUnreadConversations();
  const serverUnreads = useServerUnreads();
  const count = unread.length;

  useEffect(() => {
    document.title = count > 0 ? `(${count}) Hubbub` : "Hubbub";
  }, [count]);

  return (
    <nav className="flex h-full w-16 shrink-0 flex-col items-center gap-2 overflow-y-auto border-r bg-sidebar py-3">
      <HomeItem active={serverId === undefined} unread={count} />

      <div className="w-12 border-t" />

      {isError ? (
        <p className="h-full w-16 bg-background text-destructive">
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
        onClick={() =>
          openModal({ type: "server", serverId: null, tab: "overview" })
        }
      />

      <ServerRailButton
        label="Join server"
        Icon={Compass}
        onClick={() => openModal({ type: "joinServer" })}
      />

      <ServerRailButton
        label="Settings"
        Icon={Settings}
        onClick={() => openModal({ type: "settings" })}
      />
    </nav>
  );
}
