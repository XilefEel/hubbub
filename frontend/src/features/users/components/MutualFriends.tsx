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
              className="ring-2 ring-background"
            />
          </li>
        ))}

        {friends.length > 5 && (
          <li className="relative flex size-6 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground ring-2 ring-background">
            +{friends.length - 5}
          </li>
        )}
      </ul>

      <span className="text-xs text-muted-foreground">
        {friends.length} mutual {friends.length === 1 ? "friend" : "friends"}
      </span>
    </div>
  );
}
