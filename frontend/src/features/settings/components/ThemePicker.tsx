import { useTheme, useUIActions } from "@/app/stores/useUIStore";
import { THEMES } from "@/lib/themes";
import { cn } from "cn";
import { Check, Palette } from "lucide-react";
import ThemePreview from "./ThemePreview";

export default function ThemePicker() {
  const current = useTheme();
  const { setTheme } = useUIActions();
  const isDark = document.documentElement.classList.contains("dark");

  return (
    <div className="space-y-3">
      <span className="flex items-center gap-2 text-sm font-medium">
        <Palette className="size-4 shrink-0" />
        Choose Theme
      </span>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {THEMES.map((t) => (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={cn(
              "flex flex-col gap-2 rounded-xl border p-2 text-sm transition-colors duration-100",
              "hover:bg-accent focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              current === t.id &&
                "border-primary ring-primary bg-primary/10 hover:bg-primary/15 ring-1",
            )}
          >
            <ThemePreview id={t.id} dark={isDark} />

            <span className="flex items-center justify-between px-1">
              {t.label}
              {current === t.id && (
                <Check className="text-primary size-4 shrink-0" />
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
