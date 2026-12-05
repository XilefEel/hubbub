import { useUIActions } from "@/app/stores/useUIStore";
import Tooltip from "@/components/ui/Tooltip";
import ChannelList from "@/features/channels/components/ChannelList";
import { useChannelsSubscription } from "@/features/channels/hooks/useChannels";
import MemberList from "@/features/members/components/MemberList";
import { useMyPerms } from "@/features/roles/hooks/usePermissions";
import { usePanelSync } from "@/features/servers/hooks/usePanelSync";
import { useServerModal } from "@/features/servers/modals/useServerModal";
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

  const { openEdit } = useServerModal();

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
      <div className="h-full bg-white text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
        Loading...
      </div>
    );

  if (isError)
    return (
      <p className="h-full bg-white text-red-500 dark:bg-zinc-800">
        Failed to load server: {error.message}
      </p>
    );

  return (
    <div className="flex h-full bg-white dark:bg-zinc-800">
      <Group defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
        <Panel
          id="channels-sidebar"
          minSize="20%"
          panelRef={channelsRef}
          onResize={handleChannelsResize}
          collapsible
        >
          <aside className="dark:bg-zinc-850 flex h-full flex-col bg-white p-4 text-zinc-900 dark:text-zinc-100">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold">{server?.name}</h1>

              <Tooltip content="Hide Channels">
                <button
                  onClick={toggleChannels}
                  className="text-sm hover:text-teal-500 dark:hover:text-teal-400"
                >
                  <PanelLeft className="size-4 shrink-0" />
                </button>
              </Tooltip>
            </div>

            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Invite code: {server?.inviteCode}
            </p>

            {myPerms.ManageRoles && (
              <div
                onClick={() => server && openEdit(server, "roles")}
                className="mb-4 text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
              >
                Manage Roles
              </div>
            )}

            <ChannelList serverId={serverId} />

            <VoiceToolbar />
          </aside>
        </Panel>

        <Separator className="w-px cursor-col-resize border-l border-zinc-200 transition-colors duration-100 hover:border-teal-400 dark:border-transparent dark:hover:border-teal-500" />

        <Panel id="main-content" minSize="50%">
          <main className="h-full bg-white dark:bg-zinc-800">
            <Outlet />
          </main>
        </Panel>

        <Separator className="w-px cursor-col-resize border-l border-zinc-200 transition-colors duration-100 hover:border-teal-400 dark:border-zinc-700 dark:hover:border-teal-500" />

        <Panel
          id="members-sidebar"
          minSize="20%"
          panelRef={membersRef}
          onResize={handleMembersResize}
          collapsible
        >
          <aside className="flex h-full flex-col gap-2 bg-white p-4 dark:bg-zinc-800">
            <MemberList serverId={serverId} owner={server?.owner} />
          </aside>
        </Panel>
      </Group>
    </div>
  );
}
