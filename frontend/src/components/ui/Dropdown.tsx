import * as RadixDropdown from "@radix-ui/react-dropdown-menu";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";

export function Dropdown({
  children,
  content,
  align = "start",
}: {
  children: React.ReactNode;
  content: React.ReactNode;
  align?: "start" | "center" | "end";
}) {
  return (
    <RadixDropdown.Root modal={false}>
      <RadixDropdown.Trigger asChild>{children}</RadixDropdown.Trigger>

      <RadixDropdown.Portal>
        <RadixDropdown.Content
          align={align}
          sideOffset={4}
          className={cn(
            "z-50 min-w-55 rounded-lg border bg-background p-2 shadow-lg select-none",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          )}
        >
          {content}
        </RadixDropdown.Content>
      </RadixDropdown.Portal>
    </RadixDropdown.Root>
  );
}

export function DropdownItem({
  action,
  Icon,
  label,
  isDelete,
  show = true,
  disabled,
}: {
  action: () => void;
  Icon: LucideIcon;
  label: string;
  isDelete?: boolean;
  show?: boolean;
  disabled?: boolean;
}) {
  if (!show) return null;

  return (
    <RadixDropdown.Item
      disabled={disabled}
      onSelect={() => action()}
      className={cn(
        "flex items-center gap-3 rounded px-2 py-1.5 text-sm text-foreground transition-colors duration-100 outline-none",
        "data-highlighted:bg-accent",
        isDelete && "text-destructive data-highlighted:bg-destructive-subtle",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span>{label}</span>
    </RadixDropdown.Item>
  );
}

export function DropdownSeparator({ show = true }: { show?: boolean }) {
  if (!show) return null;
  return <RadixDropdown.Separator className="my-1 shrink-0 border-t" />;
}
