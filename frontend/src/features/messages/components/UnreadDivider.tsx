export default function UnreadDivider() {
  return (
    <div className="my-2 flex items-center gap-2 px-4">
      <div className="bg-destructive/60 h-px flex-1" />
      <span className="text-destructive-text text-xs font-semibold">New</span>
      <div className="bg-destructive/60 h-px flex-1" />
    </div>
  );
}
