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
                className="size-6 rounded-full object-cover ring-2 ring-white dark:ring-zinc-800"
              />
            ) : (
              <span className="flex size-6 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700 ring-2 ring-white dark:bg-zinc-700 dark:text-zinc-200 dark:ring-zinc-800">
                {server.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </li>
        ))}

        {servers.length > 5 && (
          <li className="relative flex size-6 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-700 ring-2 ring-white dark:bg-zinc-700 dark:text-zinc-200 dark:ring-zinc-800">
            +{servers.length - 5}
          </li>
        )}
      </ul>

      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        {servers.length} mutual {servers.length === 1 ? "server" : "servers"}
      </span>
    </div>
  );
}
