import { Hash, PanelLeft, PanelRight } from "lucide-react";
import type { Channel } from "@/lib/types";
import Tooltip from "@/components/ui/Tooltip";
import {
  useIsChannelsOpen,
  useIsMembersOpen,
  useUIActions,
} from "@/app/stores/useUIStore";

export default function ChannelHeader({
  channel,
}: {
  channel: Channel | undefined;
}) {
  const { toggleChannels, toggleMembers } = useUIActions();
  const isChannelsOpen = useIsChannelsOpen();
  const isMembersOpen = useIsMembersOpen();

  return (
    <div className="mb-2 flex items-center gap-4 border-b pb-4">
      {!isChannelsOpen && (
        <Tooltip content="Show Channels">
          <button
            onClick={toggleChannels}
            className="text-muted-foreground transition-colors duration-100 hover:text-primary"
          >
            <PanelLeft className="size-4 shrink-0" />
          </button>
        </Tooltip>
      )}

      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Hash className="size-5 shrink-0" />
        {channel?.name}
      </h2>

      {!isMembersOpen && (
        <Tooltip content="Show Members">
          <button
            onClick={toggleMembers}
            className="ml-auto text-muted-foreground transition-colors duration-100 hover:text-primary"
          >
            <PanelRight className="size-4 shrink-0" />
          </button>
        </Tooltip>
      )}
    </div>
  );
}
