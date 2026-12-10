import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createRouter, Navigate, RouterProvider } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import * as Tooltip from "@radix-ui/react-tooltip";
import "./index.css";
import "@livekit/components-styles";
import { toast } from "sonner";
import { getErrorMessage } from "./lib/utils";

const router = createRouter({
  routeTree,
  defaultNotFoundComponent: () => <Navigate to="/me" replace />,
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  }),
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Tooltip.Provider delayDuration={300}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </Tooltip.Provider>
  </StrictMode>,
);
