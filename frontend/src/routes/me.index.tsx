import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import AddFriendInput from "@/features/friends/components/AddFriendInput";
import PendingRequests from "@/features/friends/components/PendingRequests";
import FriendsList from "@/features/friends/components/FriendList";
import { cn } from "cn";
import Tooltip from "@/components/ui/Tooltip";
import { PanelLeft } from "lucide-react";
import { useIsConversationsOpen, useUIActions } from "@/app/stores/useUIStore";

const TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "add", label: "Add Friend" },
];

export const Route = createFileRoute("/me/")({
  component: FriendsPage,
});

function FriendsPage() {
  const [tab, setTab] = useState<"all" | "pending" | "add">("all");

  const isConversationsOpen = useIsConversationsOpen();
  const { toggleConversations } = useUIActions();

  return (
    <section className="mx-auto flex h-full max-w-3xl flex-col gap-4 p-4 text-foreground">
      <div className="flex items-center gap-1 border-b pb-2">
        {!isConversationsOpen && (
          <Tooltip content="Show Conversations">
            <button
              onClick={toggleConversations}
              className="mr-3 text-sm transition-colors duration-100 hover:text-primary"
            >
              <PanelLeft className="size-4 shrink-0" />
            </button>
          </Tooltip>
        )}

        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id as "all" | "pending" | "add")}
            className={cn(
              "flex items-center gap-1.5 rounded px-3 py-1 text-sm font-medium transition-colors duration-100",
              tab === id
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:bg-accent",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "all" && <FriendsList />}
      {tab === "pending" && <PendingRequests />}
      {tab === "add" && <AddFriendInput />}
    </section>
  );
}
