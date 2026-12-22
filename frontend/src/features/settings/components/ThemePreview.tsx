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
        "flex h-16 overflow-hidden rounded-md border border-border bg-background",
        dark && "dark",
      )}
    >
      <div className="w-1/4 border-r border-border bg-sidebar" />

      <div className="flex flex-1 flex-col justify-center gap-2 p-2">
        <div className="h-1.5 w-3/4 rounded-full bg-muted" />
        <div className="h-1.5 w-1/2 rounded-full bg-muted" />
        <div className="h-2 w-8 rounded-full bg-primary" />
      </div>
    </div>
  );
}
