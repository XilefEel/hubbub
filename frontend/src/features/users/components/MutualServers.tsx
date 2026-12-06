import { useMutualServers } from "@/features/servers/hooks/useServers";
import { pb } from "@/lib/pocketbase";

export default function MutualServers({ userId }: { userId: string }) {
  const servers = useMutualServers(userId);

  if (servers.length === 0) return null;

  return (
    <div className="flex items-center gap-3">
      <ul className="flex -space-x-2">
        {servers.slice(0, 5).map((server) => (
          <li key={server.id} title={server.name} className="relative">
            {server.icon ? (
              <img
                src={pb.files.getURL(server, server.icon, {
                  thumb: "100x100",
                })}
                alt="server icon"
                className="ring-background size-6 rounded-full object-cover ring-2"
              />
            ) : (
              <span className="bg-muted text-foreground ring-background flex size-6 items-center justify-center rounded-full text-xs font-semibold ring-2">
                {server.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </li>
        ))}

        {servers.length > 5 && (
          <li className="bg-muted text-foreground ring-background relative flex size-6 items-center justify-center rounded-full text-xs font-semibold ring-2">
            +{servers.length - 5}
          </li>
        )}
      </ul>

      <span className="text-muted-foreground text-xs">
        {servers.length} mutual {servers.length === 1 ? "server" : "servers"}
      </span>
    </div>
  );
}
