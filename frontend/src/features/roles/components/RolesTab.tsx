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
        className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1 text-sm transition-colors duration-100"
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
