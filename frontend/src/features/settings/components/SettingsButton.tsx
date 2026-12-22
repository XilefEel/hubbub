import { cn } from "cn";

type SettingsButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export default function SettingsButton({
  className,
  ...props
}: SettingsButtonProps) {
  return (
    <button
      className={cn(
        "rounded-md border px-3 py-1.5 text-sm transition-colors duration-100 hover:bg-accent disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
