import { useMutualFriends } from "@/features/friends/hooks/useFriendships";
import UserAvatar from "@/features/users/components/UserAvatar";

export default function MutualFriends({ userId }: { userId: string }) {
  const friends = useMutualFriends(userId);

  if (friends.length === 0) return null;

  return (
    <div className="flex items-center gap-3">
      <ul className="flex -space-x-2">
        {friends.slice(0, 5).map((friend) => (
          <li key={friend.id} title={friend.name} className="relative">
            <UserAvatar
              user={friend}
              size="size-6"
              className="ring-2 ring-white dark:ring-zinc-800"
            />
          </li>
        ))}

        {friends.length > 5 && (
          <li className="relative flex size-6 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-700 ring-2 ring-white dark:bg-zinc-700 dark:text-zinc-200 dark:ring-zinc-800">
            +{friends.length - 5}
          </li>
        )}
      </ul>

      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        {friends.length} mutual {friends.length === 1 ? "friend" : "friends"}
      </span>
    </div>
  );
}
