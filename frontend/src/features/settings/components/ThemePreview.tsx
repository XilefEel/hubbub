import { cn } from "cn";

export default function ThemePreview({
  id,
  dark,
}: {
  id: string;
  dark: boolean;
}) {
  return (
    <div
      data-theme={id}
      className={cn(
        "bg-background border-border flex h-16 overflow-hidden rounded-md border",
        dark && "dark",
      )}
    >
      <div className="bg-sidebar border-border w-1/4 border-r" />

      <div className="flex flex-1 flex-col justify-center gap-2 p-2">
        <div className="bg-muted h-1.5 w-3/4 rounded-full" />
        <div className="bg-muted h-1.5 w-1/2 rounded-full" />
        <div className="bg-primary h-2 w-8 rounded-full" />
      </div>
    </div>
  );
}
