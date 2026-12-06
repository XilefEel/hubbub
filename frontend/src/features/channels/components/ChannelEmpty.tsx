import { Hash } from "lucide-react";

export default function ChannelEmpty({ channelName }: { channelName: string }) {
  return (
    <div className="flex flex-1 flex-col justify-end gap-2 pb-8">
      <div className="bg-muted flex size-16 items-center justify-center rounded-full">
        <Hash className="text-foreground size-10" />
      </div>

      <h1 className="text-3xl font-bold">Welcome to #{channelName}!</h1>

      <p className="text-muted-foreground text-sm">
        This is the start of the #{channelName} channel.
      </p>
    </div>
  );
}
