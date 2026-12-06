import { X } from "lucide-react";
import { useMemo } from "react";

export default function FilePreview({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  const previewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  return (
    <div className="mb-2 flex w-full items-center gap-3 rounded-lg border p-2 text-xs">
      <img
        src={previewUrl || ""}
        alt="Upload preview"
        className="size-12 rounded border object-cover"
      />

      <div className="flex min-w-0 flex-col">
        <span className="text-foreground truncate font-medium">
          {file.name}
        </span>

        <span className="text-muted-foreground">
          {(file.size / 1024).toFixed(1)} KB
        </span>
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="text-muted-foreground hover:text-destructive-text ml-auto transition-colors duration-100"
      >
        <X className="size-4 shrink-0" />
      </button>
    </div>
  );
}
