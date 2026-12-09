import { useTheme, useUIActions } from "@/app/stores/useUIStore";
import { THEMES } from "@/lib/themes";
import { cn } from "cn";
import { Palette } from "lucide-react";

export default function ThemePicker() {
  const currentTheme = useTheme();
  const { setTheme } = useUIActions();

  return (
    <div>
      <span className="mb-2 flex items-center gap-2 text-sm">
        <Palette className="size-4 shrink-0" />
        Choose Theme
      </span>

      <div className="flex flex-wrap gap-2">
        {THEMES.map((t) => (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors duration-100",
              "hover:bg-accent focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              currentTheme === t.id &&
                "border-primary bg-primary/10 hover:bg-primary/15",
            )}
          >
            <span
              className="size-3 rounded-full"
              style={{ backgroundColor: t.swatch }}
              aria-hidden
            />
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
