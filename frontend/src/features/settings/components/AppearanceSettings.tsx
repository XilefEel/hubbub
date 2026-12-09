import { Moon, Sun, SunMoon } from "lucide-react";
import { useMode, useUIActions } from "@/app/stores/useUIStore";
import { cn } from "cn";
import ThemePicker from "./ThemePicker";
import FontPicker from "./FontPicker";

export default function AppearanceSettings() {
  const mode = useMode();
  const { toggleMode } = useUIActions();

  return (
    <div className="flex flex-col gap-6">
      <h3 className="font-semibold">Appearance</h3>

      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-medium">
          <SunMoon className="size-4 shrink-0" />
          Toggle Mode
        </span>

        <button
          onClick={toggleMode}
          className={cn(
            "rounded-lg border p-2 transition-colors duration-100",
            mode === "dark"
              ? "bg-foreground text-background hover:bg-foreground/50 border-transparent"
              : "text-foreground hover:bg-accent",
          )}
        >
          {mode === "dark" ? (
            <Sun className="size-4 shrink-0" />
          ) : (
            <Moon className="size-4 shrink-0" />
          )}
        </button>
      </div>

      <ThemePicker />

      <FontPicker />
    </div>
  );
}
