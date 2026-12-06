import { useOnlineUsers } from "@/features/members/hooks/usePresence";
import type { PresenceStatus } from "@/lib/types";
import { cn } from "cn";

const DOT_COLOR: Record<PresenceStatus | "offline", string> = {
  online: "bg-presence-online",
  dnd: "bg-presence-dnd",
  offline: "bg-presence-offline",
};

export default function StatusDot({
  userId,
  className = "size-2 right-0 bottom-0 ring-2",
}: {
  userId: string;
  className?: string;
}) {
  const online = useOnlineUsers();
  const status: PresenceStatus | "offline" = online[userId] ?? "offline";

  return (
    <span
      className={cn(
        "ring-background absolute rounded-full",
        DOT_COLOR[status],
        className,
      )}
    />
  );
}
