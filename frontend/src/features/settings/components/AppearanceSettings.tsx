import { Moon, Sun } from "lucide-react";
import { useTheme, useUIActions } from "@/app/stores/useUIStore";
import { cn } from "cn";

export default function AppearanceSettings() {
  const theme = useTheme();
  const { toggleTheme } = useUIActions();

  return (
    <div className="flex flex-col gap-6">
      <h3 className="font-semibold">Appearance</h3>

      <div className="flex items-center justify-between">
        <span className="text-sm">Toggle Theme</span>

        <button
          onClick={toggleTheme}
          className={cn(
            "rounded-lg border p-2 transition-colors duration-100",
            theme === "dark"
              ? "bg-foreground text-background hover:bg-foreground/50 border-transparent"
              : "text-foreground hover:bg-accent",
          )}
        >
          {theme === "dark" ? (
            <Sun className="size-4 shrink-0" />
          ) : (
            <Moon className="size-4 shrink-0" />
          )}
        </button>
      </div>
    </div>
  );
}
