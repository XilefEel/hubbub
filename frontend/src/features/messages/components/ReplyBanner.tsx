import type { Message } from "@/lib/types";
import { X } from "lucide-react";

export default function ReplyBanner({
  replyingTo,
  onCancelReply,
}: {
  replyingTo: Message;
  onCancelReply: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-t-xl bg-muted px-3 py-1.5 text-sm text-muted-foreground">
      <span>
        Replying to{" "}
        <span className="font-medium">
          {replyingTo.expand?.user?.name ?? "Unknown"}
        </span>
      </span>

      <button
        onClick={onCancelReply}
        className="text-muted-foreground transition-colors duration-100 hover:text-destructive-text"
      >
        <X className="size-4 shrink-0" />
      </button>
    </div>
  );
}
