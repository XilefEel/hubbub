import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import type { Role } from "@/lib/types";
import RoleManager from "./RoleManager";
import RoleForm from "./RoleForm";

type View =
  { type: "list" } | { type: "create" } | { type: "edit"; role: Role };

export default function RolesTab({
  serverId,
  closeModal,
}: {
  serverId: string;
  closeModal: () => void;
}) {
  const [view, setView] = useState<View>({ type: "list" });
  const role = view.type === "edit" ? view.role : null;

  const handleClose = () => {
    setView({ type: "list" });
    closeModal();
  };

  if (view.type === "list") {
    return (
      <RoleManager
        serverId={serverId}
        onSelect={(role) =>
          setView(role ? { type: "edit", role } : { type: "create" })
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setView({ type: "list" })}
        className="flex w-fit items-center gap-1 text-sm text-zinc-500 transition-colors duration-100 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        <ChevronLeft className="size-4 shrink-0" /> All roles
      </button>

      <RoleForm
        key={role?.id ?? "new"}
        serverId={serverId}
        closeModal={handleClose}
        selectedRole={role}
        mode={role ? "edit" : "create"}
      />
    </div>
  );
}
