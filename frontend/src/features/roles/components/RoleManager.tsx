import type { Role } from "@/lib/types";
import { useReorderRoles, useRoles } from "../hooks/useRoles";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useServerDetail } from "@/features/servers/hooks/useServers";
import { pb } from "@/lib/pocketbase";
import { DEFAULT_COLOR } from "@/lib/constants";

export default function RoleManager({
  serverId,
  onSelect,
}: {
  serverId: string;
  onSelect: (role: Role | null) => void;
}) {
  const { data: server } = useServerDetail(serverId);

  const { data: roles } = useRoles(serverId);
  const reorder = useReorderRoles(serverId);

  const [dragId, setDragId] = useState<string | null>(null);

  const handleDrop = (targetId: string) => {
    if (!roles || !dragId || dragId === targetId) return;
    const ids = roles.map((role) => role.id);

    const from = ids.indexOf(dragId);
    const to = ids.indexOf(targetId);

    ids.splice(from, 1);
    ids.splice(to, 0, dragId);

    reorder.mutate(ids);
    setDragId(null);
  };

  const isOwner = server?.owner === pb.authStore.record?.id;

  return (
    <div className="flex flex-col gap-1">
      <div className="mb-2">
        <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          Roles ({roles?.length ?? 0})
        </p>

        {isOwner && (
          <p className="mt-0.5 text-xs text-zinc-400 dark:text-zinc-500">
            Drag to reorder. Roles higher in the list can manage roles below
            them.
            <br />
            Click a role to edit its permissions.
          </p>
        )}
      </div>

      {roles?.map((role) => (
        <button
          key={role.id}
          draggable={isOwner}
          onDragStart={() => setDragId(role.id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDrop(role.id)}
          onDragEnd={() => setDragId(null)}
          onClick={() => onSelect(role)}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-zinc-600 transition-colors duration-100 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-700/50"
        >
          <span
            style={{ backgroundColor: role.color || DEFAULT_COLOR }}
            className="size-3 shrink-0 rounded-full"
          />
          <span className="truncate">{role.name}</span>
        </button>
      ))}

      <button
        onClick={() => onSelect(null)}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-zinc-600 transition-colors duration-100 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-700/50"
      >
        <Plus className="size-4 shrink-0" /> Create new role
      </button>
    </div>
  );
}
