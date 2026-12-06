import { Circle } from "lucide-react";
import { cn } from "cn";
import {
  useMyPresencePreference,
  useSetPresencePreference,
} from "@/features/members/hooks/usePresence";
import Select from "@/components/ui/Select";
import type { PresencePreference } from "@/lib/types";

const OPTIONS: { value: PresencePreference; label: string; dot: string }[] = [
  { value: "auto", label: "Online", dot: "bg-presence-online" },
  { value: "dnd", label: "Do Not Disturb", dot: "bg-presence-dnd" },
  { value: "invisible", label: "Invisible", dot: "bg-presence-offline" },
];

function presenceDescription(status: PresencePreference) {
  switch (status) {
    case "auto":
      return "Others can see when you're online.";
    case "dnd":
      return "You won’t get notification sounds or popups.";
    case "invisible":
      return "You appear offline to everyone else.";
  }
}

export default function PresenceSection() {
  const status = useMyPresencePreference();
  const setStatus = useSetPresencePreference();

  const current = OPTIONS.find((o) => o.value === status) ?? OPTIONS[0];

  return (
    <div className="flex items-center gap-4">
      <div className="flex flex-col gap-1">
        <span className="flex items-center gap-2 text-sm">
          <Circle className="size-4 shrink-0" />
          Status
        </span>

        <p className="text-muted-foreground text-xs">
          {presenceDescription(current.value)}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span className={cn("size-2.5 rounded-full", current.dot)} />

        <Select
          value={status}
          onValueChange={(v) => setStatus.mutate(v)}
          options={OPTIONS}
          disabled={setStatus.isPending}
          className="w-40"
        />
      </div>
    </div>
  );
}
