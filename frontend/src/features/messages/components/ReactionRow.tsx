import { cn } from "cn";

export default function ReactionRow({
  reactions,
  onToggle,
}: {
  reactions: {
    emoji: string;
    count: number;
    reactedByMe: boolean;
  }[];
  onToggle: (emoji: string) => void;
}) {
  if (reactions.length === 0) return null;

  return (
    <div className="mt-1 flex flex-wrap items-center gap-1">
      {reactions.map(({ emoji, count, reactedByMe }) => (
        <button
          key={emoji}
          onClick={() => onToggle(emoji)}
          className={cn(
            "bg-muted hover:bg-accent rounded-full border border-transparent px-2 py-1 text-sm transition-colors duration-100",
            reactedByMe &&
              "border-selected-border bg-selected hover:bg-selected-hover",
          )}
        >
          {emoji} {count}
        </button>
      ))}
    </div>
  );
}
