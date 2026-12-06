import { useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { cn } from "cn";
import { Check } from "lucide-react";
import { COLORS } from "@/lib/constants";

export default function ColorPicker({
  currentColor,
  onColorSelect,
  side = "top",
  align = "end",
  children,
}: {
  currentColor: string;
  onColorSelect: (color: string) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{children}</Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          side={side}
          align={align}
          className={cn(
            "bg-popover text-popover-foreground z-50 rounded-lg border p-1.5 shadow-md",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          )}
        >
          <div className="grid grid-cols-4 gap-1.5">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => onColorSelect(color)}
                style={{ backgroundColor: color }}
                className="relative size-8 rounded-full border-2 transition-all hover:scale-110"
              >
                {currentColor === color && (
                  <Check className="text-primary-foreground absolute inset-0 m-auto size-4 drop-shadow" />
                )}
              </button>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
