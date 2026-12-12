import { AtSign, KeyRound, Mail } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useModalActions } from "@/app/modals/useModalStore";
import SettingsRow from "./SettingsRow";

export default function AccountDetailsSection() {
  const { user } = useAuth();
  const { openModal } = useModalActions();

  return (
    <>
      <SettingsRow
        Icon={AtSign}
        label="Username"
        value={user?.name}
        onEdit={() => openModal({ type: "updateUsername" })}
      />

      <SettingsRow Icon={Mail} label="Email" value={user?.email} />

      <SettingsRow
        Icon={KeyRound}
        label="Password"
        onEdit={() => openModal({ type: "changePassword" })}
      />
    </>
  );
}
