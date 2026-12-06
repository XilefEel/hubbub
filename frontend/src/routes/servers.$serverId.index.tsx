import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/servers/$serverId/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="h-full bg-background p-8 text-muted-foreground">
      Select a channel to get started
    </div>
  );
}
