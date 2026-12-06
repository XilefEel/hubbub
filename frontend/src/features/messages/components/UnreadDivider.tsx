export default function UnreadDivider() {
  return (
    <div className="my-2 flex items-center gap-2 px-4">
      <div className="h-px flex-1 bg-destructive/60" />
      <span className="text-xs font-semibold text-destructive-text">New</span>
      <div className="h-px flex-1 bg-destructive/60" />
    </div>
  );
}
