import { cn } from "cn";

export default function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("bg-muted animate-pulse rounded", className)}
      aria-hidden="true"
    />
  );
}
