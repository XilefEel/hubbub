import UserAvatar from "@/features/users/components/UserAvatar";
import type { User } from "@/lib/types";
import { cn } from "cn";

export default function MentionSuggestions({
  mentions,
  selectedIndex,
  handleSelectMention,
}: {
  mentions: User[];
  selectedIndex: number;
  handleSelectMention: (user: User) => void;
}) {
  return (
    <ul className="bg-background absolute bottom-full mb-2 w-64 overflow-hidden rounded-xl border shadow-lg">
      {mentions.map((user, i) => (
        <li key={user.id}>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleSelectMention(user);
            }}
            className={cn(
              "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors duration-100",
              i === selectedIndex && "bg-accent",
            )}
          >
            <UserAvatar user={user} size="size-5" />
            {user.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
