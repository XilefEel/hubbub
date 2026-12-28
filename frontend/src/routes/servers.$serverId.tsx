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
import { ChevronDown, Link, LogOut, PanelLeft, Settings } from "lucide-react";
import { useRef } from "react";
import {
  type PanelImperativeHandle,
  useDefaultLayout,
  Panel,
  Separator,
  Group,
} from "react-resizable-panels";
import { useServerMembersSubscription } from "@/features/members/hooks/useServerMembers";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/Dropdown";
import { pb } from "@/lib/pocketbase";
import { toast } from "sonner";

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
  const isOwner = server?.owner === pb.authStore.record?.id;

  const handleCopyInvite = () => {
    toast.success("Invite code copied to clipboard");
    navigator.clipboard.writeText(server?.inviteCode ?? "");
  };

  if (isLoading)
    return (
      <div className="h-full bg-background text-foreground">Loading...</div>
    );

  if (isError)
    return (
      <p className="h-full bg-background text-destructive">
        Failed to load server: {error.message}
      </p>
    );

  if (!server)
    return (
      <p className="h-full bg-background text-destructive">
        Server not found or you do not have access.
      </p>
    );

  return (
    <div className="flex h-full bg-background">
      <Group defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
        <Panel
          id="channels-sidebar"
          minSize="20%"
          panelRef={channelsRef}
          onResize={handleChannelsResize}
          collapsible
        >
          <aside className="flex h-full flex-col bg-sidebar p-4 text-foreground">
            <div className="mb-4 flex items-center gap-2">
              <div className="min-w-0 text-xl font-bold">
                <Dropdown
                  content={
                    <>
                      <DropdownItem
                        Icon={Link}
                        label="Copy Invite Code"
                        action={handleCopyInvite}
                      />
                      <DropdownItem
                        Icon={Settings}
                        label="Server Settings"
                        show={myPerms.ManageRoles}
                        action={() =>
                          openModal({
                            type: "server",
                            serverId: server.id,
                            tab: "overview",
                          })
                        }
                      />
                      <DropdownSeparator show={!isOwner} />
                      <DropdownItem
                        Icon={LogOut}
                        label="Leave Server"
                        isDelete
                        show={!isOwner}
                        action={() =>
                          openModal({ type: "leaveServer", serverId })
                        }
                      />
                    </>
                  }
                >
                  <button
                    type="button"
                    className="flex max-w-full items-center gap-1 rounded-md hover:bg-accent"
                  >
                    <h1 className="truncate">{server?.name}</h1>
                    <ChevronDown className="size-4 shrink-0" />
                  </button>
                </Dropdown>
              </div>

              <Tooltip content="Hide Channels">
                <button
                  type="button"
                  onClick={toggleChannels}
                  className="ml-auto text-muted-foreground transition-colors duration-100 hover:text-primary"
                >
                  <PanelLeft className="size-4" />
                </button>
              </Tooltip>
            </div>

            <ChannelList serverId={serverId} />

            <VoiceToolbar />
          </aside>
        </Panel>

        <Separator className="w-px cursor-col-resize border-l transition-colors duration-100 hover:border-primary" />

        <Panel id="main-content" minSize="50%">
          <main className="h-full bg-background">
            <Outlet />
          </main>
        </Panel>

        <Separator className="w-px cursor-col-resize border-l transition-colors duration-100 hover:border-primary" />

        <Panel
          id="members-sidebar"
          minSize="20%"
          panelRef={membersRef}
          onResize={handleMembersResize}
          collapsible
        >
          <aside className="flex h-full flex-col gap-2 bg-sidebar p-4">
            <MemberList serverId={serverId} owner={server?.owner} />
          </aside>
        </Panel>
      </Group>
    </div>
  );
}
