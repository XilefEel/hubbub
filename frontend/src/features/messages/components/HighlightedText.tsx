import type { User } from "@/lib/types";
import { parseMentions } from "@/lib/utils";

export default function HighlightedText({
  content,
  mentions,
}: {
  content: string;
  mentions: User[];
}) {
  if (mentions.length === 0) return <>{content}</>;

  return (
    <>
      {parseMentions(mentions, content).map((part, i) =>
        i % 2 === 1 ? (
          <span
            key={i}
            className="rounded bg-primary/10 text-primary"
          >
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
