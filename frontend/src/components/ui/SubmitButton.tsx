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
        "bg-primary text-primary-foreground hover:bg-primary-hover disabled:hover:bg-primary rounded-lg px-3 py-1.5 transition-colors duration-100 disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
