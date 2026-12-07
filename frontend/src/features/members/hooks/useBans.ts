import { pb } from "@/lib/pocketbase";
import { queryKeys } from "@/lib/querykeys";
import type { ServerBan } from "@/lib/types";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";

export function useBanMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serverId, userId }: { serverId: string; userId: string }) =>
      pb.send<void>(`/api/servers/${serverId}/bans/${userId}`, {
        method: "POST",
      }),
    onSuccess: (_data, { serverId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.serverMembers.byServer(serverId),
      });
    },
  });
}

export function useServerBans(serverId: string) {
  return useQuery({
    queryKey: queryKeys.bans.byServer(serverId),
    queryFn: () =>
      pb.send<ServerBan[]>(`/api/servers/${serverId}/bans`, { method: "GET" }),
    enabled: !!serverId,
  });
}

export function useUnbanMember(serverId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) =>
      pb.send<void>(`/api/servers/${serverId}/bans/${userId}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.bans.byServer(serverId),
      });
    },
  });
}
