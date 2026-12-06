import { CornerUpLeft } from "lucide-react";
import type { Message } from "@/lib/types";

export default function ReplyReference({ replyTo }: { replyTo: Message }) {
  return (
    <div className="text-muted-foreground flex items-center gap-1 text-xs">
      <CornerUpLeft className="size-3 shrink-0" />

      <span className="text-muted-foreground font-medium">
        {replyTo.expand?.user?.name ?? "Unknown"}
      </span>

      <span className="truncate">{replyTo.content}</span>
    </div>
  );
}
