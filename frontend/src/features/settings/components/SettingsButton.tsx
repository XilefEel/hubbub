import { cn } from "cn";

type SettingsButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export default function SettingsButton({
  className,
  ...props
}: SettingsButtonProps) {
  return (
    <button
      className={cn(
        "hover:bg-accent rounded-md border px-3 py-1.5 text-sm transition-colors duration-100 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
