import { useFont, useUIActions } from "@/app/stores/useUIStore";
import { FONTS } from "@/lib/fonts";
import { cn } from "cn";
import { TypeIcon } from "lucide-react";

export default function FontPicker() {
  const current = useFont();
  const { setFont } = useUIActions();

  return (
    <div>
      <span className="mb-2 flex items-center gap-2 text-sm font-medium">
        <TypeIcon className="size-4 shrink-0" />
        Choose Font
      </span>
      <div
        role="radiogroup"
        aria-label="Code font"
        className="flex flex-wrap gap-2"
      >
        {FONTS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={current === f.id}
            onClick={() => setFont(f.id)}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm transition-colors duration-100",
              "hover:bg-accent focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              current === f.id &&
                "border-primary bg-primary/10 hover:bg-primary/15",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
