import { cn } from "cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export default function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "w-full rounded-lg px-3 py-1.5 text-sm outline-none focus:outline-none",
        "border-input border",
        "focus-visible:ring-ring focus-visible:ring-2",
        className,
      )}
      {...props}
    />
  );
}
