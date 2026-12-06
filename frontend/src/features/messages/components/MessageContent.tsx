import type { User } from "@/lib/types";
import { parseMentions } from "@/lib/utils";

export default function MessageContent({
  content,
  mentions,
}: {
  content: string;
  mentions: User[] | undefined;
}) {
  if (content.trim() === "") return null;

  const parts = mentions?.length ? parseMentions(mentions, content) : [content];

  return (
    <p className="text-sm wrap-anywhere whitespace-pre-wrap text-foreground">
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span
            key={i}
            className="rounded bg-primary/10 px-1 font-semibold text-primary"
          >
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  );
}
