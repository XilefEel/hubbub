import { useServerBans, useUnbanMember } from "../hooks/useBans";
import type { ServerBan } from "@/lib/types";
import UserAvatar from "@/features/users/components/UserAvatar";
import { formatDistanceToNow } from "date-fns";

export default function BansTab({ serverId }: { serverId: string }) {
  const { data: bans, isLoading, isError } = useServerBans(serverId);
  const unban = useUnbanMember(serverId);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading bans…</p>;
  }
  if (isError || !bans) {
    return <p className="text-sm text-destructive">Failed to load bans.</p>;
  }

  return (
    <section>
      <h2 className="mb-2 font-semibold">Bans ({bans.length})</h2>

      {bans.length === 0 ? (
        <p className="text-sm text-muted-foreground">No banned users.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {bans.map((ban) => (
            <BanRow
              key={ban.id}
              ban={ban}
              disabled={unban.isPending}
              onUnban={() => unban.mutate(ban.user)}
            />
          ))}
        </ul>
      )}

      {unban.isError && (
        <p className="mt-2 text-xs text-destructive">Failed to unban user.</p>
      )}
    </section>
  );
}

function BanRow({
  ban,
  disabled,
  onUnban,
}: {
  ban: ServerBan;
  disabled: boolean;
  onUnban: () => void;
}) {
  const user = ban.expand?.user;
  const moderator = ban.expand?.bannedBy?.name ?? "Unknown";
  const name = user?.name ?? "Deleted user";

  return (
    <li className="group flex items-center gap-2 rounded px-2 py-1 text-sm transition-colors duration-100 hover:bg-accent">
      <UserAvatar user={user} />

      <div className="flex min-w-0 flex-col">
        <p className="truncate text-sm">{name}</p>
        <p className="truncate text-xs text-muted-foreground">
          Banned by {moderator} ·{" "}
          <span>{formatDistanceToNow(ban.created, { addSuffix: true })}</span>
        </p>
      </div>

      <button
        onClick={() => {
          // replace with a proper modal
          if (window.confirm(`Unban ${name}?`)) onUnban();
        }}
        disabled={disabled}
        className="ml-auto text-sm text-destructive opacity-0 transition-opacity duration-100 group-hover:opacity-100 hover:underline focus-visible:opacity-100"
      >
        unban
      </button>
    </li>
  );
}
