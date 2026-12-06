import { pb } from "@/lib/pocketbase";
import type { ServerMember } from "@/lib/types";
import { cn } from "cn";
import UserAvatar from "@/features/users/components/UserAvatar";
import MemberContextMenu from "./MemberContextMenu";
import UserCard from "@/features/users/components/UserCard";
import { Crown } from "lucide-react";

export default function MemberListItem({
  member,
  isOwner,
  serverId,
  isOnline,
}: {
  member: ServerMember;
  isOwner: boolean;
  serverId: string;
  isOnline: boolean;
}) {
  const currentUserId = pb.authStore.record?.id;
  const isSelf = member.user === currentUserId;

  return (
    <MemberContextMenu
      member={member}
      serverId={serverId}
      isOwner={isOwner}
      isSelf={isSelf}
    >
      <div>
        <UserCard user={member.expand?.user}>
          <li
            className={cn(
              "hover:bg-accent flex items-center gap-2 rounded px-2 py-1 text-sm transition-colors duration-100",
              !isOnline && "opacity-70 hover:opacity-100",
            )}
          >
            <UserAvatar user={member.expand?.user} size="size-8" showStatus />

            <span className={cn(isSelf && "font-semibold")}>
              {member.expand?.user?.name || "Unknown User"}{" "}
            </span>

            {isOwner && <Crown className="text-primary size-4" />}

            {isSelf && (
              <span className="text-muted-foreground text-xs">(You)</span>
            )}
          </li>
        </UserCard>
      </div>
    </MemberContextMenu>
  );
}
