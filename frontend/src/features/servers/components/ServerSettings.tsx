import { useMyPerms } from "@/features/roles/hooks/usePermissions";
import { Ban, Settings, Shield, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import ServerForm from "./ServerForm";
import RolesTab from "@/features/roles/components/RolesTab";
import BansTab from "@/features/members/components/BansTab";
import type { ServerTab } from "@/app/modals/useModalStore";
import InviteSection from "./InviteSection";
import { useServerDetail } from "../hooks/useServers";

const TABS: { id: ServerTab; label: string; Icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", Icon: Settings },
  { id: "roles", label: "Roles", Icon: Shield },
  { id: "bans", label: "Bans", Icon: Ban },
];

export default function ServerSettings({
  serverId,
  tab,
  setTab,
  closeModal,
}: {
  serverId: string;
  tab: ServerTab;
  setTab: (tab: ServerTab) => void;
  closeModal: () => void;
}) {
  const { data: server } = useServerDetail(serverId);
  const permissions = useMyPerms(serverId);

  const allowed: Record<ServerTab, boolean> = {
    overview: permissions.ManageServer,
    roles: permissions.ManageRoles,
    bans: permissions.BanMembers,
  };

  const tabs = TABS.filter((t) => allowed[t.id]);
  const activeTab = allowed[tab] ? tab : tabs[0]?.id;

  if (!activeTab || !server) return null;

  return (
    <div className="flex h-120">
      <nav className="flex w-48 shrink-0 flex-col border-r pr-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            onClick={() => setTab(tab.id)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-100",
              tab.id === activeTab
                ? "bg-accent font-medium text-accent-foreground"
                : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground",
            )}
          >
            <tab.Icon className="size-4 shrink-0" />
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="min-w-0 flex-1 overflow-y-auto px-6">
        {activeTab === "overview" ? (
          // edit server details
          <>
            <h2 className="mb-2 font-semibold">Server details</h2>
            <ServerForm server={server} closeModal={closeModal} />
            <InviteSection server={server} />
          </>
        ) : activeTab === "roles" ? (
          <RolesTab serverId={serverId} closeModal={closeModal} />
        ) : (
          <BansTab serverId={serverId} />
        )}
      </div>
    </div>
  );
}
