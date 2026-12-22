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
    <div className="flex h-full bg-background text-foreground">
      <Group defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
        <Panel
          id="dm-sidebar"
          minSize="20%"
          panelRef={sidebarRef}
          onResize={handleConversationsResize}
          collapsible
        >
          <div className="flex h-full min-w-56 flex-col bg-sidebar p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <Link
                to="/me"
                className="flex w-full items-center gap-2 rounded px-2 py-1 transition-colors duration-100 hover:bg-accent"
              >
                <UsersRound className="size-4" />
                Friends
              </Link>

              <Tooltip content="Hide Conversations">
                <button
                  onClick={toggleConversations}
                  className="text-muted-foreground transition-colors duration-100 hover:text-primary"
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

        <Separator className="w-px cursor-col-resize border-l transition-colors duration-100 hover:border-primary" />

        <Panel id="main-content" minSize="50%">
          <main className="h-full bg-background">
            <Outlet />
          </main>
        </Panel>
      </Group>
    </div>
  );
}
