import { useUIActions } from "@/app/stores/useUIStore";
import Tooltip from "@/components/ui/Tooltip";
import ConversationList from "@/features/conversations/components/ConversationList";
import { usePanelSync } from "@/features/conversations/hooks/usePanelSync";
import VoiceToolbar from "@/features/voice/components/VoiceToolbar";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { PanelLeft, UsersRound } from "lucide-react";
import { useRef } from "react";
import {
  type PanelImperativeHandle,
  useDefaultLayout,
  Panel,
  Separator,
  Group,
} from "react-resizable-panels";

export const Route = createFileRoute("/me")({
  component: MePage,
});

function MePage() {
  const sidebarRef = useRef<PanelImperativeHandle>(null);

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "hubbub-dm-layout",
    storage: localStorage,
  });

  const { handleConversationsResize } = usePanelSync({
    sidebarRef,
  });

  const { toggleConversations } = useUIActions();

  return (
    <div className="bg-background text-foreground flex h-full">
      <Group defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
        <Panel
          id="dm-sidebar"
          minSize="20%"
          panelRef={sidebarRef}
          onResize={handleConversationsResize}
          collapsible
        >
          <div className="bg-sidebar flex h-full min-w-56 flex-col p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <Link
                to="/me"
                className="hover:bg-accent flex w-full items-center gap-2 rounded px-2 py-1 transition-colors duration-100"
              >
                <UsersRound className="size-4" />
                Friends
              </Link>

              <Tooltip content="Hide Conversations">
                <button
                  onClick={toggleConversations}
                  className="hover:text-primary text-muted-foreground transition-colors duration-100"
                >
                  <PanelLeft className="size-4 shrink-0" />
                </button>
              </Tooltip>
            </div>

            <div className="my-3 shrink-0 border-t" />

            <ConversationList />

            <div className="mt-auto">
              <VoiceToolbar />
            </div>
          </div>
        </Panel>

        <Separator className="hover:border-primary w-px cursor-col-resize border-l transition-colors duration-100 dark:border-transparent" />

        <Panel id="main-content" minSize="50%">
          <main className="bg-background h-full">
            <Outlet />
          </main>
        </Panel>
      </Group>
    </div>
  );
}
