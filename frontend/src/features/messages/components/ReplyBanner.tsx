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
    <div className="bg-muted text-muted-foreground flex items-center justify-between rounded-t-xl px-3 py-1.5 text-sm">
      <span>
        Replying to{" "}
        <span className="font-medium">
          {replyingTo.expand?.user?.name ?? "Unknown"}
        </span>
      </span>

      <button
        onClick={onCancelReply}
        className="text-muted-foreground hover:text-destructive-text transition-colors duration-100"
      >
        <X className="size-4 shrink-0" />
      </button>
    </div>
  );
}
