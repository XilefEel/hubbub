import { useState } from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { Hash, Volume2 } from "lucide-react";
import { cn } from "cn";
import SubmitButton from "@/components/ui/SubmitButton";
import Input from "@/components/ui/Input";
import Dialog from "@/components/ui/Dialog";
import { useCreateChannel } from "../hooks/useChannels";
import { useCreateChannelModal } from "./useCreateChannelModal";

export default function CreateChannelModal() {
  const { isOpen, serverId, closeModal, setIsOpen } = useCreateChannelModal();

  if (!serverId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen} title="Create channel">
      <CreateChannelForm
        key={serverId}
        serverId={serverId}
        onSuccess={closeModal}
      />
    </Dialog>
  );
}

function CreateChannelForm({
  serverId,
  onSuccess,
}: {
  serverId: string;
  onSuccess?: () => void;
}) {
  // const { isOwner } = useCurrentMembership(serverId);

  const [name, setName] = useState("");
  const [type, setType] = useState<"text" | "voice">("text");

  const createChannel = useCreateChannel(serverId);

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    // if (!isOwner) return;

    createChannel.mutate(
      { name, type },
      {
        onSuccess: () => {
          setName("");
          onSuccess?.();
        },
      },
    );
  };

  // if (!isOwner) return null;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-sm">
      <div className="flex flex-col gap-2">
        <label>Channel Type</label>

        <RadioGroup.Root
          value={type}
          onValueChange={(value) => setType(value as "text" | "voice")}
          className="flex flex-col gap-2"
        >
          <RadioGroup.Item
            value="text"
            className={cn(
              "group flex items-center justify-between rounded-lg p-3 transition-colors duration-100",
              "hover:bg-accent data-[state=checked]:bg-accent",
              "focus-visible:ring-ring focus:outline-none focus-visible:ring-2",
            )}
          >
            <div className="flex items-center gap-3">
              <Hash className="size-5 shrink-0" />

              <div className="flex flex-col text-left">
                <span className="font-semibold">Text</span>
                <span className="text-muted-foreground text-xs">
                  Post images, stickers, opinions, and puns
                </span>
              </div>
            </div>

            <div className="border-input group-data-[state=checked]:border-primary flex size-5 items-center justify-center rounded-full border-2">
              <RadioGroup.Indicator className="bg-primary size-3 rounded-full" />
            </div>
          </RadioGroup.Item>

          <RadioGroup.Item
            value="voice"
            className={cn(
              "group flex items-center justify-between rounded-lg p-3 transition-colors duration-100",
              "hover:bg-accent data-[state=checked]:bg-accent",
              "focus-visible:ring-ring focus:outline-none focus-visible:ring-2",
            )}
          >
            <div className="flex items-center gap-3">
              <Volume2 className="size-5 shrink-0" />

              <div className="flex flex-col text-left">
                <span className="font-semibold">Voice</span>
                <span className="text-muted-foreground text-xs">
                  Hang out together with voice, video, and screen share
                </span>
              </div>
            </div>

            <div className="border-input group-data-[state=checked]:border-primary flex size-5 items-center justify-center rounded-full border-2">
              <RadioGroup.Indicator className="bg-primary size-3 rounded-full" />
            </div>
          </RadioGroup.Item>
        </RadioGroup.Root>
      </div>

      <div className="flex flex-col gap-2">
        <label>Channel Name</label>

        <div className="relative flex items-center">
          <span className="text-placeholder absolute left-3 text-lg font-bold">
            {type === "text" ? (
              <Hash className="size-4 shrink-0" />
            ) : (
              <Volume2 className="size-4 shrink-0" />
            )}
          </span>

          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New Channel"
            className="py-1.5 pr-3 pl-9"
          />
        </div>
      </div>

      {createChannel.isError && (
        <p className="text-destructive-text text-sm">
          {createChannel.error.message}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <SubmitButton disabled={createChannel.isPending || name.trim() === ""}>
          Create channel
        </SubmitButton>
      </div>
    </form>
  );
}
