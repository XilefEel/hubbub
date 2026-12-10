import type { User } from "@/lib/types";
import { Clock, UserRoundCheck, UserRoundX, UserRoundPlus } from "lucide-react";
import {
  useFriendshipStatus,
  useSendFriendRequest,
  useRespondToFriendRequest,
} from "../hooks/useFriendships";
import Tooltip from "@/components/ui/Tooltip";
import { toast } from "sonner";

export default function FriendRequestButton({ user }: { user: User }) {
  const relation = useFriendshipStatus(user?.id);
  const sendRequest = useSendFriendRequest();
  const respondToFriendRequest = useRespondToFriendRequest();

  const handleAccept = (friendshipId: string) => {
    respondToFriendRequest.mutate(
      { friendshipId, accept: true },
      { onSuccess: () => toast.success("Friend request accepted") },
    );
  };

  const handleRemove = (friendshipId: string) => {
    respondToFriendRequest.mutate(
      { friendshipId, accept: false },
      { onSuccess: () => toast.success("Friend removed") },
    );
  };

  const handleSubmit = () =>
    sendRequest.mutate(user.name, {
      onSuccess: (result) => {
        if (result.status === "sent") toast.success("Friend request sent");
      },
    });

  if (relation?.kind === "outgoing_pending") {
    return (
      <Tooltip content="Friend Request Sent">
        <span className="bg-overlay text-primary-foreground rounded-full p-1.5 text-sm opacity-70">
          <Clock className="size-4 shrink-0" />
        </span>
      </Tooltip>
    );
  }

  if (relation?.kind === "incoming_pending") {
    return (
      <Tooltip content="Accept Friend Request">
        <button
          onClick={() => handleAccept(relation.friendship.id)}
          className="bg-overlay text-primary-foreground hover:text-primary rounded-full p-1.5 text-sm transition-colors duration-100"
        >
          <UserRoundCheck className="size-4 shrink-0" />
        </button>
      </Tooltip>
    );
  }

  if (relation?.kind === "friends") {
    return (
      <Tooltip content="Remove Friend">
        <button
          onClick={() => handleRemove(relation.friendship.id)}
          className="bg-overlay text-primary-foreground hover:text-destructive rounded-full p-1.5 text-sm transition-colors duration-100"
        >
          <UserRoundX className="size-4 shrink-0" />
        </button>
      </Tooltip>
    );
  }

  return (
    <Tooltip content="Add Friend">
      <button
        onClick={handleSubmit}
        className="bg-overlay text-primary-foreground hover:text-primary rounded-full p-1.5 text-sm transition-colors duration-100"
      >
        <UserRoundPlus className="size-4 shrink-0" />
      </button>
    </Tooltip>
  );
}
