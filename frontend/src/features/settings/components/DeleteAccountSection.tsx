import { Trash2 } from "lucide-react";

export default function DeleteAccountSection() {
  return (
    <div className="flex items-center gap-4">
      <span className="text-destructive-text flex items-center gap-2 text-sm">
        <Trash2 className="size-4 shrink-0" />
        Delete Account
      </span>

      <button className="bg-destructive text-destructive-foreground hover:bg-destructive-hover ml-auto w-18 rounded-md py-1.5 text-sm transition-colors duration-100">
        Delete
      </button>
    </div>
  );
}
