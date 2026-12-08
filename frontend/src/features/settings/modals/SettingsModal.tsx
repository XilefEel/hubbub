import { useState } from "react";
import Dialog from "@/components/ui/Dialog";
import { User, Palette, LogOut, Shield, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import AccountSettings from "../components/AccountSettings";
import AppearanceSettings from "../components/AppearanceSettings";
import { useSettingsModal } from "./useSettingsModal";
import { pb } from "@/lib/pocketbase";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import PrivacySettings from "../components/PrivacySettings";

type TabId = "account" | "appearance" | "privacy";

const TABS: { id: TabId; label: string; Icon: LucideIcon }[] = [
  { id: "account", label: "Account", Icon: User },
  { id: "appearance", label: "Appearance", Icon: Palette },
  { id: "privacy", label: "Privacy", Icon: Shield },
];

export default function SettingsModal() {
  const { isOpen, setIsOpen } = useSettingsModal();
  const [activeTab, setActiveTab] = useState<TabId>("account");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return (
    <Dialog
      open={isOpen}
      onOpenChange={setIsOpen}
      title="Settings"
      width="max-w-3xl"
    >
      <div className="flex h-120">
        <nav className="flex w-48 shrink-0 flex-col border-r pr-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-100",
                tab.id === activeTab
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground",
              )}
            >
              <tab.Icon className="size-4 shrink-0" />
              {tab.label}
            </button>
          ))}

          <button
            onClick={async () => {
              setIsOpen(false);
              await pb.realtime.unsubscribe().catch(() => {});
              pb.authStore.clear();
              queryClient.clear();
              navigate({ to: "/login" });
            }}
            className="text-destructive hover:bg-destructive-subtle mt-auto flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-100"
          >
            <LogOut className="size-4 shrink-0" />
            Log out
          </button>
        </nav>

        <div className="flex-1 overflow-y-auto px-6">
          {activeTab === "account" && <AccountSettings />}
          {activeTab === "appearance" && <AppearanceSettings />}
          {activeTab === "privacy" && <PrivacySettings />}
        </div>
      </div>
    </Dialog>
  );
}
