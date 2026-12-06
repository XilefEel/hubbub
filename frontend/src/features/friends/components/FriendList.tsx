import { pb } from "@/lib/pocketbase";
import UserAvatar from "@/features/users/components/UserAvatar";
import { useAcceptedFriends } from "../hooks/useAcceptedFriends";
import { useOpenConversation } from "@/features/conversations/hooks/useOpenConversation";

export default function FriendsList() {
  const userId = pb.authStore.record?.id;

  const friends = useAcceptedFriends(userId);
  const { open, isPending } = useOpenConversation();

  return (
    <div className="flex flex-col gap-1 text-sm">
      <h2 className="text-muted-foreground font-semibold">
        Friends — {friends.length}
      </h2>

      {friends.length === 0 && (
        <p className="text-muted-foreground">
          No friends yet. Use the Add Friend tab to send a request.
        </p>
      )}

      {friends.map((friend) => (
        <button
          key={friend.id}
          onClick={() => open(friend.id)}
          disabled={isPending}
          className="hover:bg-accent flex w-full items-center gap-2 rounded px-2 py-1 transition-colors duration-100"
        >
          <UserAvatar user={friend} size="size-10" showStatus />
          <span>{friend.name || "Unknown User"}</span>
        </button>
      ))}
    </div>
  );
}
