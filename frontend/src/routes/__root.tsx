import {
  createRootRoute,
  Outlet,
  redirect,
  useLocation,
} from "@tanstack/react-router";
import { pb } from "../lib/pocketbase";
import ServerRail from "@/features/servers/components/ServerRail";
import { useFriendshipsSubscription } from "@/features/friends/hooks/useFriendships";
import GlobalModals from "@/app/modals/GlobalModals";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useConversationsSubscription } from "@/features/conversations/hooks/useConversations";
import { useDmCallsSubscription } from "@/features/voice/hooks/useVoiceParticipants";
import { usePresenceSubscription } from "@/features/members/hooks/usePresence";
import { useReadStatesSubscription } from "@/features/channels/hooks/useReadStates";
import { useMyChannelsSubscription } from "@/features/channels/hooks/useChannels";
import { Toaster } from "sonner";
import { CheckCircle2, XCircle, Info } from "lucide-react";
import { useMode } from "@/app/stores/useUIStore";

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    const isLoggedIn = pb.authStore.isValid;
    const isLoginPage = location.pathname === "/login";

    if (!isLoggedIn && !isLoginPage) {
      throw redirect({ to: "/login" });
    }
    if (isLoggedIn && isLoginPage) {
      throw redirect({ to: "/me" });
    }
    if (isLoggedIn && location.pathname === "/") {
      throw redirect({ to: "/me" });
    }
  },
  component: RootLayout,
});

function RootLayout() {
  const mode = useMode();

  const location = useLocation();
  const isLoginPage = location.pathname === "/login";

  useMyChannelsSubscription();
  useReadStatesSubscription();
  useFriendshipsSubscription();
  useConversationsSubscription();
  useDmCallsSubscription();
  usePresenceSubscription();

  if (isLoginPage) {
    return (
      <>
        <Outlet />
        <ReactQueryDevtools />
        <AppToaster theme={mode} />
      </>
    );
  }

  return (
    <>
      <div className="flex h-screen w-screen overflow-hidden">
        <ServerRail />
        <div className="flex-1 overflow-hidden">
          <Outlet />
          <GlobalModals />
          <AppToaster theme={mode} />
          <ReactQueryDevtools />
        </div>
      </div>
    </>
  );
}

function AppToaster({ theme }: { theme: "light" | "dark" }) {
  return (
    <Toaster
      theme={theme}
      position="top-right"
      closeButton
      icons={{
        success: <CheckCircle2 className="text-success size-4" />,
        error: <XCircle className="text-destructive size-4" />,
        info: <Info className="text-primary size-4" />,
      }}
    />
  );
}
