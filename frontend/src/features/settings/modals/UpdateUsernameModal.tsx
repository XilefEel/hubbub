import { useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import Dialog from "@/components/ui/Dialog";
import SubmitButton from "@/components/ui/SubmitButton";
import Input from "@/components/ui/Input";
import { useUpdateUsername } from "@/features/users/hooks/useUserProfile";

export default function UpdateUsernameModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose} title="Update Username">
      <UpdateUsernameForm currentName={user.name} onSuccess={onClose} />
    </Dialog>
  );
}

function UpdateUsernameForm({
  currentName,
  onSuccess,
}: {
  currentName: string;
  onSuccess?: () => void;
}) {
  const [name, setName] = useState(currentName);
  const updateUsername = useUpdateUsername();

  const trimmed = name.trim();
  const canSave = trimmed !== "" && trimmed !== currentName;

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();

    updateUsername.mutate({ name: trimmed }, { onSuccess });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 text-sm">
      <Input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="New username"
        disabled={updateUsername.isPending}
      />

      {updateUsername.isError && (
        <p className="text-destructive text-sm">
          {updateUsername.error.message}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <SubmitButton disabled={updateUsername.isPending || !canSave}>
          {updateUsername.isPending ? "Saving..." : "Update"}
        </SubmitButton>
      </div>
    </form>
  );
}
