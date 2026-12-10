import { pb } from "@/lib/pocketbase";
import UserAvatar from "@/features/users/components/UserAvatar";
import {
  useFriendships,
  useRespondToFriendRequest,
} from "../hooks/useFriendships";
import { toast } from "sonner";

export default function PendingRequests() {
  const userId = pb.authStore.record?.id;
  const { data: friendships } = useFriendships(userId);
  const respond = useRespondToFriendRequest();

  const incoming =
    friendships?.filter(
      (f) => f.status === "pending" && f.addressee === userId,
    ) ?? [];

  const outgoing =
    friendships?.filter(
      (f) => f.status === "pending" && f.requester === userId,
    ) ?? [];

  if (incoming.length === 0 && outgoing.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No pending friend requests.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4 text-sm">
      {incoming.length > 0 && (
        <section className="flex flex-col gap-1">
          <h2 className="text-muted-foreground font-semibold">
            Incoming — {incoming.length}
          </h2>

          {incoming.map((f) => (
            <div key={f.id} className="flex items-center gap-2 px-2 py-1">
              <UserAvatar user={f.expand?.requester} size="size-10" />
              <span>{f.expand?.requester?.name}</span>

              <div className="text-muted-foreground ml-auto flex gap-2 text-xs">
                <button
                  onClick={() =>
                    respond.mutate(
                      { friendshipId: f.id, accept: true },
                      {
                        onSuccess: () =>
                          toast.success("Friend request accepted"),
                      },
                    )
                  }
                  disabled={respond.isPending}
                  className="hover:text-foreground transition-colors duration-100"
                >
                  accept
                </button>

                <button
                  onClick={() =>
                    respond.mutate(
                      { friendshipId: f.id, accept: false },
                      {
                        onSuccess: () =>
                          toast.success("Friend request ignored"),
                      },
                    )
                  }
                  disabled={respond.isPending}
                  className="hover:text-foreground transition-colors duration-100"
                >
                  ignore
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {outgoing.length > 0 && (
        <section className="flex flex-col gap-1">
          <h2 className="text-muted-foreground font-semibold">
            Outgoing — {outgoing.length}
          </h2>

          {outgoing.map((f) => (
            <div key={f.id} className="flex items-center gap-2 px-2 py-1">
              <UserAvatar user={f.expand?.addressee} size="size-10" />
              <span>{f.expand?.addressee?.name}</span>

              <button
                onClick={() =>
                  respond.mutate(
                    { friendshipId: f.id, accept: false },
                    {
                      onSuccess: () =>
                        toast.success("Friend request canceled"),
                    },
                  )
                }
                disabled={respond.isPending}
                className="text-muted-foreground hover:text-foreground ml-auto text-xs transition-colors duration-100"
              >
                cancel
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
