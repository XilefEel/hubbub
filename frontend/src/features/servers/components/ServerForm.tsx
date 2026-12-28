import Input from "@/components/ui/Input";
import SubmitButton from "@/components/ui/SubmitButton";
import { pb } from "@/lib/pocketbase";
import type { Server } from "@/lib/types";
import { useState, useRef, useMemo, useEffect } from "react";
import {
  useCreateServer,
  useRegenerateInvite,
  useUpdateServer,
} from "../hooks/useServers";
import { useNavigate } from "@tanstack/react-router";
import { Link } from "lucide-react";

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
  const [copied, setCopied] = useState(false);

  const copyInviteCode = async () => {
    if (!server) return;
    await navigator.clipboard.writeText(server.inviteCode);
    setCopied(true);
  };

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

  const regenerate = useRegenerateInvite();

  const handleRegenerate = () => {
    if (!server) return;
    if (
      !window.confirm("Regenerate the code? The current one will stop working.")
    )
      return;
    regenerate.mutate(server.id, { onSuccess: () => setCopied(false) });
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
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-muted text-xl">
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
              className="rounded-md border px-3 py-1.5 text-sm transition-colors duration-100 hover:bg-accent disabled:opacity-50"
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
                className="rounded-md border px-3 py-1.5 text-sm transition-colors duration-100 hover:bg-accent disabled:opacity-50"
              >
                Remove
              </button>
            )}
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            JPG, PNG or GIF. Max 5MB.
          </p>
        </div>
      </div>

      <div
        className={isEdit ? "flex items-center gap-2" : "flex flex-col gap-4"}
      >
        <div className="min-w-0 flex-1">
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Server name"
          />
        </div>

        <div className="flex justify-end">
          <SubmitButton
            disabled={mutation.isPending || !hasChanges || name.trim() === ""}
          >
            {isEdit ? "Save" : "Create server"}
          </SubmitButton>
        </div>
      </div>

      {isEdit && (
        <div className="flex items-center gap-2 border-t pt-4">
          <span className="flex items-center gap-2">
            <Link className="size-4 shrink-0" />
            Invite Code
          </span>

          <p className="ml-auto font-mono text-muted-foreground select-all">
            {server.inviteCode}
          </p>

          <button
            type="button"
            onClick={handleRegenerate}
            className="shrink-0 rounded-md border px-3 py-1.5 transition-colors duration-100 hover:bg-accent"
          >
            Regenerate
          </button>

          <button
            type="button"
            onClick={copyInviteCode}
            className="shrink-0 rounded-md border px-3 py-1.5 transition-colors duration-100 hover:bg-accent"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      )}
    </form>
  );
}
