import * as RadixCheckbox from "@radix-ui/react-checkbox";
import { cn } from "cn";
import { Check } from "lucide-react";

export default function Checkbox(
  props: React.ComponentProps<typeof RadixCheckbox.Root>,
) {
  return (
    <RadixCheckbox.Root
      {...props}
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded transition-colors duration-100",
        "border bg-background",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
      )}
    >
      <RadixCheckbox.Indicator>
        <Check className="size-3.5 text-primary-foreground" strokeWidth={3} />
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  );
}
