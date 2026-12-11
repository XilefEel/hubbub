import { Volume2, Hash } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useJoinVoiceChannel } from "@/features/voice/hooks/useVoiceChannel";
import { useChannelReads } from "../hooks/useReadStates";
import ChannelContextMenu from "./ChannelContextMenu";
import type { Channel, VoiceParticipant, VoiceScope } from "@/lib/types";
import VoiceParticipantsList from "@/features/voice/components/VoiceParticipantsList";
import { useActiveScope } from "@/features/voice/store/useVoiceChannelStore";
import { cn } from "cn";
import { isChannelUnread } from "../utils/unread";
import { useVisitChannel } from "../stores/useRecentChannelStore";

export default function ChannelItem({
  channel,
  serverId,
  participants,
}: {
  channel: Channel;
  serverId: string;
  participants: VoiceParticipant[];
}) {
  const visit = useVisitChannel();

  const activeScope = useActiveScope();
  const joinVoice = useJoinVoiceChannel();

  const scope: VoiceScope = {
    type: "channel",
    id: channel.id,
  };

  const isThisChannelActive = activeScope?.id === channel.id;

  const { data: reads, isPending } = useChannelReads();
  const read = reads?.get(channel.id);

  const mentionCount = read?.mentionCount ?? 0;

  const isUnread = !isPending && isChannelUnread(channel, read);

  const handleClick = () => {
    if (isThisChannelActive) return;
    if (channel.type === "text") {
      visit({
        serverId,
        channelId: channel.id,
        channelName: channel.name,
      });
      return;
    }
    joinVoice.mutate(scope);
  };

  return (
    <div>
      <ChannelContextMenu channel={channel}>
        <Link
          to="/servers/$serverId/channels/$channelId"
          params={{ serverId, channelId: channel.id }}
          onClick={handleClick}
          className={cn(
            "flex w-full items-center gap-1 rounded px-2 py-1 text-sm transition-colors duration-100",
            "text-muted-foreground",
            "not-data-[status=active]:hover:bg-accent/50 not-data-[status=active]:hover:text-accent-foreground",
            "data-[status=active]:bg-accent data-[status=active]:text-foreground data-[status=active]:font-semibold",
          )}
        >
          {channel.type === "voice" ? (
            <Volume2 className="size-4 shrink-0" />
          ) : (
            <Hash className="size-4 shrink-0" />
          )}

          <span className="truncate">{channel.name}</span>

          {mentionCount > 0 ? (
            <span className="bg-destructive text-destructive-foreground ml-auto rounded-full px-1.5 text-[10px] font-bold">
              {mentionCount}
            </span>
          ) : (
            isUnread && (
              <span className="bg-primary ml-auto size-1.5 rounded-full" />
            )
          )}
        </Link>
      </ChannelContextMenu>

      {channel.type === "voice" && (
        <VoiceParticipantsList participants={participants} />
      )}
    </div>
  );
}
