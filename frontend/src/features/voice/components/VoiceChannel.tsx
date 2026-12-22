import type { Channel, VoiceScope } from "@/lib/types";
import { useJoinVoiceChannel } from "../hooks/useVoiceChannel";
import VoiceRoomView from "./VoiceRoomView";
import { useIsInVoiceCall } from "../store/useVoiceChannelStore";

export default function VoiceChannel({ channel }: { channel: Channel }) {
  const scope: VoiceScope = {
    type: "channel",
    id: channel.id,
  };

  const isInVoiceCall = useIsInVoiceCall(scope);
  const joinVoice = useJoinVoiceChannel();

  if (!isInVoiceCall)
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-foreground">
        <h2 className="text-2xl font-semibold">{channel.name}</h2>

        <p className="text-sm text-muted-foreground">
          No one is currently in this channel.
        </p>

        <button
          onClick={() => joinVoice.mutate(scope)}
          className="rounded-md border px-3 py-1.5 text-sm transition-colors duration-100 hover:bg-accent disabled:opacity-50"
        >
          Join Voice
        </button>
      </div>
    );

  return <VoiceRoomView scope={scope} />;
}
