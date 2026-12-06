import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/servers/$serverId/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="bg-background text-muted-foreground h-full p-8">
      Select a channel to get started
    </div>
  );
}
