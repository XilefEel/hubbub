import Popover from "@/components/ui/Popover";
import Tooltip from "@/components/ui/Tooltip";
import { useOpenConversation } from "@/features/conversations/hooks/useOpenConversation";
import FriendRequestButton from "@/features/friends/components/FriendRequestButton";
import UserAvatar from "@/features/users/components/UserAvatar";
import { pb } from "@/lib/pocketbase";
import type { User } from "@/lib/types";
import { MessageCircle } from "lucide-react";
import MutualServers from "./MutualServers";
import MutualFriends from "./MutualFriends";
import { useServerId } from "@/features/servers/hooks/useServers";
import UserRoles from "@/features/users/components/UserRoles";

export default function UserCard({
  user,
  children,
}: {
  user: User | undefined;
  children: React.ReactNode;
}) {
  const currentUserId = pb.authStore.record?.id;
  const { open, isPending } = useOpenConversation();

  const serverId = useServerId();

  if (!user) return null;

  return (
    <Popover
      padding="p-0"
      side="right"
      trigger={children}
      lockScrollSelector="[data-editor-scroll-container]"
      content={
        <>
          <div
            style={{
              backgroundColor: user?.bannerColor ?? "#14B8A6",
            }}
            className="flex h-20 w-full items-start justify-end gap-2 rounded-t-lg p-3"
          >
            {currentUserId !== user.id && (
              <Tooltip content="Send Message">
                <button
                  onClick={() => open(user.id)}
                  disabled={isPending}
                  className="rounded-full bg-black/50 p-1.5 text-sm text-white transition-colors duration-100 hover:text-teal-400"
                >
                  <MessageCircle className="size-4 shrink-0" />
                </button>
              </Tooltip>
            )}

            {currentUserId !== user.id && <FriendRequestButton user={user} />}
          </div>

          <div className="px-3 pb-3">
            <div className="relative -mt-10 mb-2">
              <UserAvatar
                user={user}
                size="size-20"
                className="border-6 border-white dark:border-zinc-800"
                showStatus
                statusClassName="size-4 right-1 bottom-1 ring-4"
              />
            </div>

            <h3 className="font-semibold">{user.name}</h3>

            {user.bio && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {user.bio}
              </p>
            )}

            {serverId && <UserRoles userId={user.id} serverId={serverId} />}

            {currentUserId !== user.id && (
              <div className="mt-3 flex flex-col gap-3 border-t border-zinc-200 pt-3 empty:hidden dark:border-zinc-700">
                <MutualServers userId={user.id} />
                <MutualFriends userId={user.id} />
              </div>
            )}
          </div>
        </>
      }
    />
  );
}
