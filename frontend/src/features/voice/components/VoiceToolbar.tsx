import {
  Mic,
  MicOff,
  Headphones,
  HeadphoneOff,
  PhoneOff,
  Monitor,
  MonitorOff,
  Video,
  VideoOff,
} from "lucide-react";
import Tooltip from "@/components/ui/Tooltip";
import { useVoiceControls } from "../hooks/useVoiceControls";
import {
  useIsDeafened,
  useIsVideoEnabled,
  useIsScreenSharing,
  useIsMuted,
  useActiveScope,
} from "../store/useVoiceChannelStore";

export default function VoiceToolbar() {
  const activeScope = useActiveScope();

  const isMuted = useIsMuted();
  const isDeafened = useIsDeafened();
  const isVideoEnabled = useIsVideoEnabled();
  const isScreenSharing = useIsScreenSharing();

  const {
    toggleMute,
    toggleDeafen,
    toggleVideo,
    toggleScreenShare,
    disconnect,
  } = useVoiceControls();

  if (!activeScope) return null;

  return (
    <div className="mt-auto flex items-center justify-center gap-2 rounded bg-muted px-2 py-1">
      <Tooltip content={isMuted ? "Unmute" : "Mute"}>
        <button
          onClick={toggleMute}
          className="rounded p-1.5 transition-colors duration-100 hover:bg-accent"
        >
          {isMuted ? (
            <MicOff className="size-4 shrink-0" />
          ) : (
            <Mic className="size-4 shrink-0" />
          )}
        </button>
      </Tooltip>

      <Tooltip content={isDeafened ? "Undeafen" : "Deafen"}>
        <button
          onClick={toggleDeafen}
          className="rounded p-1.5 transition-colors duration-100 hover:bg-accent"
        >
          {isDeafened ? (
            <HeadphoneOff className="size-4 shrink-0" />
          ) : (
            <Headphones className="size-4 shrink-0" />
          )}
        </button>
      </Tooltip>

      <Tooltip content={isVideoEnabled ? "Disable Video" : "Enable Video"}>
        <button
          onClick={toggleVideo}
          className="rounded p-1.5 transition-colors duration-100 hover:bg-accent"
        >
          {isVideoEnabled ? (
            <Video className="size-4 shrink-0" />
          ) : (
            <VideoOff className="size-4 shrink-0" />
          )}
        </button>
      </Tooltip>

      <Tooltip
        content={
          isScreenSharing ? "Stop Screen Sharing" : "Start Screen Sharing"
        }
      >
        <button
          onClick={toggleScreenShare}
          className="rounded p-1.5 transition-colors duration-100 hover:bg-accent"
        >
          {isScreenSharing ? (
            <Monitor className="size-4 shrink-0" />
          ) : (
            <MonitorOff className="size-4 shrink-0" />
          )}
        </button>
      </Tooltip>

      <Tooltip content="Disconnect">
        <button
          onClick={disconnect}
          className="rounded p-1.5 text-destructive-text transition-colors duration-100 hover:bg-destructive-subtle"
        >
          <PhoneOff className="size-4 shrink-0" />
        </button>
      </Tooltip>
    </div>
  );
}
