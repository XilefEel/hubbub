import { TrackRefContext, VideoTrack } from "@livekit/components-react";
import { useIsDeafened } from "../store/useVoiceChannelStore";
import type { User } from "@/lib/types";
import UserAvatar from "@/features/users/components/UserAvatar";
import { cn } from "cn";
import { MicOff, HeadphoneOff } from "lucide-react";
import VoiceAvatar from "./VoiceAvatar";

export default function VoiceTile({
  userByIdentity,
  cameraOff = "card",
}: {
  userByIdentity: Map<string, User>;
  cameraOff?: "card" | "avatar";
}) {
  const isDeafened = useIsDeafened();

  return (
    <TrackRefContext.Consumer>
      {(trackRef) => {
        if (!trackRef) return null;

        const participant = trackRef.participant;
        const showMuted = !participant.isMicrophoneEnabled;
        const hasVideo =
          !!trackRef.publication && !trackRef.publication.isMuted;

        const user = userByIdentity.get(participant.identity);

        // if the participant has no video and the cameraOff is "avatar", just use VoiceAvatar
        if (!hasVideo && cameraOff === "avatar") {
          return <VoiceAvatar trackRef={trackRef} user={user} />;
        }

        return (
          <div
            className={cn(
              "bg-background relative overflow-hidden rounded-2xl ring-2",
              participant.isSpeaking ? "ring-ring" : "ring-transparent",
            )}
          >
            {hasVideo ? (
              <VideoTrack
                trackRef={trackRef}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="bg-foreground flex h-full w-full items-center justify-center">
                <UserAvatar user={user} size="size-16" />
              </div>
            )}

            <div className="bg-overlay absolute bottom-2 left-2 flex items-center gap-3 rounded-lg px-3 py-1">
              {showMuted && (
                <MicOff className="text-destructive-text size-4 shrink-0" />
              )}

              {isDeafened && participant.isLocal && (
                <HeadphoneOff className="text-destructive-text size-4 shrink-0" />
              )}

              <span className="text-background text-sm font-medium">
                {participant.name || participant.identity}
              </span>
            </div>
          </div>
        );
      }}
    </TrackRefContext.Consumer>
  );
}
