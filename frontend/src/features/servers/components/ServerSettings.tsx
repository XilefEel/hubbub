import { useMyPerms } from "@/features/roles/hooks/usePermissions";
import type { Server } from "@/lib/types";
import { Ban, Settings, Shield, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import ServerForm from "./ServerForm";
import RolesTab from "@/features/roles/components/RolesTab";
import BansTab from "@/features/members/components/BansTab";

type TabId = "overview" | "roles" | "bans";

const TABS: { id: TabId; label: string; Icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", Icon: Settings },
  { id: "roles", label: "Roles", Icon: Shield },
  { id: "bans", label: "Bans", Icon: Ban },
];

export default function ServerSettings({
  server,
  tab,
  setTab,
  closeModal,
}: {
  server: Server;
  tab: TabId;
  setTab: (tab: TabId) => void;
  closeModal: () => void;
}) {
  const permissions = useMyPerms(server.id);
  const canManageSettings = permissions.ManageServer;
  const canManageRoles = permissions.ManageRoles;

  const allowed: Record<TabId, boolean> = {
    overview: canManageSettings,
    roles: canManageRoles,
    bans: permissions.BanMembers,
  };

  const tabs = TABS.filter((t) => allowed[t.id]);
  const activeTab = allowed[tab] ? tab : tabs[0].id;

  return (
    <div className="flex h-120">
      <nav className="flex w-48 shrink-0 flex-col gap-1 border-r border-zinc-200 pr-2 dark:border-zinc-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            onClick={() => setTab(tab.id)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-100",
              tab.id === activeTab
                ? "bg-zinc-100 font-medium dark:bg-zinc-700"
                : "dark:hover:bg-zinc-750 text-zinc-600 hover:bg-zinc-50 dark:text-zinc-300",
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
          <ServerForm server={server} closeModal={closeModal} />
        ) : activeTab === "roles" ? (
          <RolesTab serverId={server.id} closeModal={closeModal} />
        ) : (
          <BansTab serverId={server.id} />
        )}
      </div>
    </div>
  );
}
