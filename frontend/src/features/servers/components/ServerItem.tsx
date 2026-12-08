import Tooltip from "@/components/ui/Tooltip";
import { pb } from "@/lib/pocketbase";
import type { Server } from "@/lib/types";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import ServerContextMenu from "./ServerContextMenu";

export default function ServerItem({
  server,
  selectedServerId,
  unreads,
}: {
  server: Server;
  selectedServerId: string;
  unreads?: { unread: boolean; mentions: number };
}) {
  const hasMentions = (unreads?.mentions ?? 0) > 0;

  return (
    <ServerContextMenu server={server}>
      <div className="group relative flex w-full justify-center">
        <span
          className={cn(
            "bg-foreground absolute top-1/2 left-0 w-1 -translate-y-1/2 rounded-r-full",
            "transition-[height] duration-100",
            selectedServerId === server.id ? "h-10" : "h-0 group-hover:h-5",
          )}
        />

        <Tooltip content={server.name} side="right">
          <div className="relative">
            <Link
              to="/servers/$serverId"
              params={{ serverId: server.id }}
              aria-label={server.name}
              className={cn(
                "flex size-10 shrink-0 items-center justify-center overflow-hidden",
                "transition-[border-radius,background-color] duration-100",
                selectedServerId === server.id
                  ? "bg-primary text-primary-foreground rounded-xl"
                  : "bg-accent hover:bg-primary hover:text-primary-foreground text-foreground rounded-[50%] hover:rounded-xl",
              )}
            >
              {server.icon ? (
                <img
                  src={pb.files.getURL(server, server.icon, {
                    thumb: "100x100",
                  })}
                  alt="server icon"
                  className="size-full object-cover"
                />
              ) : (
                server.name.slice(0, 2).toUpperCase()
              )}
            </Link>

            {hasMentions && (
              <span className="bg-destructive text-destructive-foreground absolute -right-1 -bottom-1 rounded-full px-1.5 text-xs font-medium">
                {unreads!.mentions > 99 ? "99+" : unreads!.mentions}
              </span>
            )}
          </div>
        </Tooltip>
      </div>
    </ServerContextMenu>
  );
}
