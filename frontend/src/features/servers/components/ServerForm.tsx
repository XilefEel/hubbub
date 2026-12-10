import Input from "@/components/ui/Input";
import SubmitButton from "@/components/ui/SubmitButton";
import { pb } from "@/lib/pocketbase";
import type { Server } from "@/lib/types";
import { useState, useRef, useMemo, useEffect } from "react";
import { useCreateServer, useUpdateServer } from "../hooks/useServers";
import { useNavigate } from "@tanstack/react-router";

export default function ServerForm({
  server,
  closeModal,
}: {
  server: Server | null;
  closeModal: () => void;
}) {
  const navigate = useNavigate();

  const isEdit = server !== null;

  const [name, setName] = useState(server?.name ?? "");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [removeIcon, setRemoveIcon] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const createServer = useCreateServer();
  const updateServer = useUpdateServer();
  const mutation = isEdit ? updateServer : createServer;

  const objectUrl = useMemo(
    () => (iconFile ? URL.createObjectURL(iconFile) : null),
    [iconFile],
  );

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const previewUrl =
    objectUrl ??
    (server && !removeIcon && server.icon
      ? pb.files.getURL(server, server.icon, { thumb: "100x100" })
      : null);

  const hasChanges = isEdit
    ? name !== server.name || iconFile !== null || removeIcon
    : true;

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();

    if (isEdit) {
      updateServer.mutate(
        {
          serverId: server.id,
          name: name !== server.name ? name : undefined,
          icon: iconFile ?? (removeIcon ? "" : undefined),
        },
        { onSuccess: closeModal },
      );
    } else {
      createServer.mutate(
        { name, icon: iconFile ?? undefined },
        {
          onSuccess: (server) => {
            closeModal();
            navigate({
              to: "/servers/$serverId",
              params: { serverId: server.id },
            });
          },
        },
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-sm">
      <div className="flex items-center gap-4">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Server icon"
            className="size-16 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="bg-muted flex size-16 shrink-0 items-center justify-center rounded-full text-xl">
            {name.slice(0, 2).toUpperCase()}
          </div>
        )}

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setIconFile(file);
                setRemoveIcon(false);
              }
            }}
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={mutation.isPending}
              className="hover:bg-accent rounded-md border px-3 py-1.5 text-sm transition-colors duration-100 disabled:opacity-50"
            >
              {previewUrl ? "Change icon" : "Upload icon"}
            </button>

            {previewUrl && (
              <button
                type="button"
                onClick={() => {
                  setIconFile(null);
                  setRemoveIcon(true);
                }}
                disabled={mutation.isPending}
                className="hover:bg-accent rounded-md border px-3 py-1.5 text-sm transition-colors duration-100 disabled:opacity-50"
              >
                Remove
              </button>
            )}
          </div>

          <p className="text-muted-foreground mt-1 text-xs">
            JPG, PNG or GIF. Max 5MB.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Server name"
        />

        {mutation.isError && (
          <p className="text-destructive">{mutation.error.message}</p>
        )}

        <div className="flex justify-end">
          <SubmitButton
            disabled={mutation.isPending || !hasChanges || name.trim() === ""}
          >
            {isEdit ? "Save" : "Create server"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
