import { useState, type ReactNode } from "react";
import { EmojiPicker } from "frimousse";
import * as Popover from "@radix-ui/react-popover";
import type {
  EmojiPickerListCategoryHeaderProps,
  EmojiPickerListRowProps,
  EmojiPickerListEmojiProps,
} from "frimousse";
import { cn } from "cn";

export function EmojiPickerPopover({
  onEmojiSelect,
  side = "top",
  align = "end",
  children,
}: {
  onEmojiSelect: (emoji: string) => void;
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
            "z-50",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          )}
        >
          <EmojiPicker.Root
            onEmojiSelect={({ emoji }) => {
              onEmojiSelect(emoji);
              setOpen(false);
            }}
            className="bg-background flex h-90 w-75 flex-col rounded-lg border shadow-md"
          >
            <EmojiPicker.Search
              className="text-foreground mx-2 mt-2 rounded-lg border px-2 py-1 text-sm outline-none focus:outline-none"
              placeholder="Search emoji..."
            />

            <EmojiPicker.Viewport className="relative flex-1 outline-none">
              <EmojiPicker.Empty className="text-muted-foreground absolute inset-0 flex items-center justify-center text-sm">
                No emoji found.
              </EmojiPicker.Empty>

              <EmojiPicker.List
                className="select-none"
                components={{
                  CategoryHeader: ({
                    category,
                    ...props
                  }: EmojiPickerListCategoryHeaderProps) => (
                    <div
                      className="bg-background text-muted-foreground px-3 pt-3 pb-1.5 text-xs font-medium"
                      {...props}
                    >
                      {category.label}
                    </div>
                  ),
                  Row: ({ children, ...props }: EmojiPickerListRowProps) => (
                    <div className="px-2" {...props}>
                      {children}
                    </div>
                  ),
                  Emoji: ({ emoji, ...props }: EmojiPickerListEmojiProps) => (
                    <button
                      className="data-active:bg-accent flex size-8 items-center justify-center rounded-md text-xl transition-colors duration-100"
                      {...props}
                    >
                      {emoji.emoji}
                    </button>
                  ),
                }}
              />
            </EmojiPicker.Viewport>
          </EmojiPicker.Root>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
