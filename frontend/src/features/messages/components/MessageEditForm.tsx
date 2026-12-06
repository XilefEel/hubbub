export default function MessageEditForm({
  value,
  onChange,
  onSubmit,
  onKeyDown,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: React.SubmitEvent) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  disabled: boolean;
}) {
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        autoFocus
        disabled={disabled}
        className="border-input focus:border-ring flex-1 rounded border px-2 py-0.5 text-sm outline-none"
      />
    </form>
  );
}
