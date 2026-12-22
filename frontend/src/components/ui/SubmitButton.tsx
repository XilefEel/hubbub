import { cn } from "cn";

type SubmitButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export default function SubmitButton({
  className,
  children,
  ...props
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      className={cn(
        "rounded-lg bg-primary px-3 py-1.5 text-primary-foreground transition-colors duration-100 hover:bg-primary-hover disabled:opacity-50 disabled:hover:bg-primary",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
