import { useState } from "react";
import { Link } from "lucide-react";
import type { Server } from "@/lib/types";
import { useRegenerateInvite } from "../hooks/useServers";
import { pb } from "@/lib/pocketbase";

export default function InviteSection({ server }: { server: Server }) {
  const [copied, setCopied] = useState(false);
  const regenerate = useRegenerateInvite();
  const isOwner = pb.authStore.record?.id === server.owner;

  const copyInviteCode = async () => {
    try {
      await navigator.clipboard.writeText(server.inviteCode);
      setCopied(true);
    } catch {
      window.alert("Couldn't copy the code. Select it and copy manually.");
    }
  };

  const handleRegenerate = () => {
    if (
      !window.confirm("Regenerate the code? The current one will stop working.")
    )
      return;
    regenerate.mutate(server.id, { onSuccess: () => setCopied(false) });
  };

  return (
    <section className="mt-4 border-t pt-4 text-sm">
      <div className="flex items-center gap-2">
        <Link className="size-4 shrink-0" />
        <span>Invite code</span>

        <p className="ml-auto font-mono text-muted-foreground select-all">
          {server.inviteCode}
        </p>

        {isOwner && (
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerate.isPending}
            className="shrink-0 rounded-md border px-3 py-1.5 transition-colors duration-100 hover:bg-accent"
          >
            Regenerate
          </button>
        )}

        <button
          type="button"
          onClick={copyInviteCode}
          className="shrink-0 rounded-md border px-3 py-1.5 transition-colors duration-100 hover:bg-accent"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      {regenerate.isError && (
        <p className="mt-2 text-destructive">{regenerate.error.message}</p>
      )}
    </section>
  );
}
