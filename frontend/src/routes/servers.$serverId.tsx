import { useUIActions } from "@/app/stores/useUIStore";
import Tooltip from "@/components/ui/Tooltip";
import ChannelList from "@/features/channels/components/ChannelList";
import { useChannelsSubscription } from "@/features/channels/hooks/useChannels";
import MemberList from "@/features/members/components/MemberList";
import { useMyPerms } from "@/features/roles/hooks/usePermissions";
import { usePanelSync } from "@/features/servers/hooks/usePanelSync";
import { useModalActions } from "@/app/modals/useModalStore";
import {
  serverDetailOptions,
  useServerDetail,
} from "@/features/servers/hooks/useServers";
import VoiceToolbar from "@/features/voice/components/VoiceToolbar";
import { useServerCallsSubscription } from "@/features/voice/hooks/useVoiceParticipants";
import { isNotFoundError } from "@/lib/utils";
import { queryClient } from "@/main";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { PanelLeft } from "lucide-react";
import { useRef } from "react";
import {
  type PanelImperativeHandle,
  useDefaultLayout,
  Panel,
  Separator,
  Group,
} from "react-resizable-panels";
import { useServerMembersSubscription } from "@/features/members/hooks/useServerMembers";

export const Route = createFileRoute("/servers/$serverId")({
  loader: async ({ params }) => {
    try {
      await queryClient.query(serverDetailOptions(params.serverId));
    } catch (err) {
      if (isNotFoundError(err)) {
        throw redirect({ to: "/me", replace: true });
      }
      throw err;
    }
  },
  component: ServerPage,
});

function ServerPage() {
  const { serverId } = Route.useParams();
  const { data: server, isLoading, isError, error } = useServerDetail(serverId);

  const { openModal } = useModalActions();

  const channelsRef = useRef<PanelImperativeHandle>(null);
  const membersRef = useRef<PanelImperativeHandle>(null);

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "hubbub-layout",
    storage: localStorage,
  });

  const { handleChannelsResize, handleMembersResize } = usePanelSync({
    channelsRef,
    membersRef,
  });

  const { toggleChannels } = useUIActions();

  useChannelsSubscription(serverId);
  useServerMembersSubscription(serverId);
  useServerCallsSubscription(serverId);

  const myPerms = useMyPerms(serverId);

  if (isLoading)
    return (
      <div className="bg-background text-foreground h-full">Loading...</div>
    );

  if (isError)
    return (
      <p className="bg-background text-destructive h-full">
        Failed to load server: {error.message}
      </p>
    );

  return (
    <div className="bg-background flex h-full">
      <Group defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
        <Panel
          id="channels-sidebar"
          minSize="20%"
          panelRef={channelsRef}
          onResize={handleChannelsResize}
          collapsible
        >
          <aside className="bg-sidebar text-foreground flex h-full flex-col p-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold">{server?.name}</h1>

              <Tooltip content="Hide Channels">
                <button
                  onClick={toggleChannels}
                  className="hover:text-primary text-muted-foreground transition-colors duration-100"
                >
                  <PanelLeft className="size-4 shrink-0" />
                </button>
              </Tooltip>
            </div>

            <p className="text-muted-foreground text-sm">
              Invite code: {server?.inviteCode}
            </p>

            {myPerms.ManageRoles && (
              <div
                onClick={() =>
                  server && openModal({ type: "server", server, tab: "roles" })
                }
                className="text-muted-foreground hover:text-foreground mb-4 text-sm"
              >
                Manage Roles
              </div>
            )}

            <ChannelList serverId={serverId} />

            <VoiceToolbar />
          </aside>
        </Panel>

        <Separator className="hover:border-primary w-px cursor-col-resize border-l transition-colors duration-100" />

        <Panel id="main-content" minSize="50%">
          <main className="bg-background h-full">
            <Outlet />
          </main>
        </Panel>

        <Separator className="hover:border-primary w-px cursor-col-resize border-l transition-colors duration-100" />

        <Panel
          id="members-sidebar"
          minSize="20%"
          panelRef={membersRef}
          onResize={handleMembersResize}
          collapsible
        >
          <aside className="bg-sidebar flex h-full flex-col gap-2 p-4">
            <MemberList serverId={serverId} owner={server?.owner} />
          </aside>
        </Panel>
      </Group>
    </div>
  );
}
