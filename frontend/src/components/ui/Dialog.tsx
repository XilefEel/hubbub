import * as RadixDialog from "@radix-ui/react-dialog";
import { cn } from "cn";
import { X } from "lucide-react";

export default function Dialog({
  open,
  onOpenChange,
  title,
  width = "max-w-md",
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  width?: string;
  children: React.ReactNode;
}) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm" />

        <RadixDialog.Content
          className={cn(
            "fixed w-full rounded-xl p-4 shadow-lg",
            "top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
            "border bg-background text-foreground",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
            width,
          )}
        >
          <div className="mb-4 flex items-center justify-between">
            <RadixDialog.Title className="text-lg font-semibold text-foreground">
              {title}
            </RadixDialog.Title>

            <RadixDialog.Close className="text-muted-foreground transition-colors duration-100 hover:text-foreground">
              <X className="size-4 shrink-0" />
            </RadixDialog.Close>
          </div>

          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
