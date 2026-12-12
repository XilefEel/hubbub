import { Command } from "cmdk";
import { useNavigate, useParams } from "@tanstack/react-router";
import * as RadixDialog from "@radix-ui/react-dialog";
import { useRecentChannels } from "../stores/useRecentChannelStore";

export default function QuickSwitchModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const recent = useRecentChannels();
  const { channelId: currentId } = useParams({ strict: false });
  const navigate = useNavigate();

  const items = recent.filter((r) => r.channelId !== currentId);

  return (
    <RadixDialog.Root open={isOpen} onOpenChange={onClose}>
      <RadixDialog.Portal>
        <RadixDialog.Content className="bg-background text-foreground fixed inset-x-0 top-[5vh] z-50 mx-auto w-full max-w-md overflow-hidden rounded-xl border shadow-lg">
          <Command loop>
            <Command.Input
              placeholder="Jump to a recent channel..."
              className="w-full border-b p-2 text-sm outline-none"
            />

            <Command.List className="max-h-72 overflow-y-auto p-1">
              <Command.Empty className="text-muted-foreground p-2 text-sm">
                No recent channels.
              </Command.Empty>

              {items.map((c) => (
                <Command.Item
                  key={c.channelId}
                  value={`${c.channelName} ${c.channelId}`}
                  className="data-[selected=true]:bg-accent rounded-md px-2 py-1.5 text-sm transition-colors duration-100"
                  onSelect={() => {
                    navigate({
                      to: "/servers/$serverId/channels/$channelId",
                      params: { serverId: c.serverId, channelId: c.channelId },
                    });
                    onClose();
                  }}
                >
                  # {c.channelName}
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
