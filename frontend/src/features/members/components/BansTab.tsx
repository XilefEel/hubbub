import { useServerBans } from "../hooks/useBans";
import type { ServerBan } from "@/lib/types";
import UserAvatar from "@/features/users/components/UserAvatar";
import { formatDistanceToNow } from "date-fns";

export default function BansTab({ serverId }: { serverId: string }) {
  const { data: bans, isLoading, isError } = useServerBans(serverId);

  if (isLoading) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading bans…</p>
    );
  }
  if (isError || !bans) {
    return (
      <p className="text-sm text-red-500 dark:text-red-400">
        Failed to load bans.
      </p>
    );
  }

  return (
    <section>
      <h2 className="mb-2 font-semibold">Bans ({bans.length})</h2>

      {bans.length === 0 ? (
        <p className="text-sm text-zinc-500">No banned users.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {bans.map((ban) => (
            <BanRow key={ban.id} ban={ban} />
          ))}
        </ul>
      )}
    </section>
  );
}

function BanRow({ ban }: { ban: ServerBan }) {
  const user = ban.expand?.user;
  const moderator = ban.expand?.bannedBy?.name ?? "Unknown";
  const name = user?.name ?? "Deleted user";

  return (
    <li className="dark:hover:bg-zinc-750 flex items-center gap-2 rounded px-2 py-1 text-sm transition-colors duration-100 hover:bg-zinc-50">
      <UserAvatar user={user} />

      <div className="flex min-w-0 flex-col">
        <p className="truncate text-sm">{name}</p>
        <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
          Banned by {moderator} ·{" "}
          <span>{formatDistanceToNow(ban.created, { addSuffix: true })}</span>
        </p>
      </div>
    </li>
  );
}
