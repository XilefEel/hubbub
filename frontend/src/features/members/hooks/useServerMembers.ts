import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { pb } from "@/lib/pocketbase";
import { queryKeys } from "@/lib/querykeys";
import { Collections } from "@/lib/collections";
import type { ServerBan, ServerMember } from "@/lib/types";
import { useEffect } from "react";

export function useServerMembers(serverId: string) {
  return useQuery({
    queryKey: queryKeys.serverMembers.byServer(serverId),
    queryFn: () =>
      pb.collection(Collections.ServerMembers).getFullList({
        filter: pb.filter("server = {:id}", { id: serverId }),
        expand: "user,roles",
      }),
    enabled: !!serverId,
  });
}

export function useServerMembersSubscription(serverId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!serverId) return;

    const key = queryKeys.serverMembers.byServer(serverId);
    const unsubPromise = pb
      .collection(Collections.ServerMembers)
      .subscribe<ServerMember>(
        "*",
        (e) => {
          queryClient.setQueryData<ServerMember[]>(key, (old) => {
            if (!old) return old;
            switch (e.action) {
              case "create":
                return old.some((m) => m.id === e.record.id)
                  ? old
                  : [...old, e.record];
              case "update":
                return old.map((m) =>
                  m.id === e.record.id
                    ? { ...m, ...e.record, expand: m.expand }
                    : m,
                );
              case "delete":
                return old.filter((m) => m.id !== e.record.id);
              default:
                return old;
            }
          });
        },
        { filter: pb.filter("server = {:id}", { id: serverId }) },
      );

    unsubPromise.catch((err) =>
      console.warn("server members subscription failed:", err),
    );

    return () => {
      unsubPromise.then((unsub) => unsub()).catch(() => {});
    };
  }, [queryClient, serverId]);
}

export function useCurrentMember(serverId: string) {
  const { data: members } = useServerMembers(serverId);
  const userId = pb.authStore.record?.id;
  return members?.find((m) => m.user === userId) ?? null;
}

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

export function useBans(serverId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.bans.byServer(serverId),
    queryFn: () =>
      pb.send<ServerBan[]>(`/api/servers/${serverId}/bans`, { method: "GET" }),
    enabled: !!serverId && enabled,
  });
}

export function useKickMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serverId, userId }: { serverId: string; userId: string }) =>
      pb.send<void>(`/api/servers/${serverId}/members/${userId}`, {
        method: "DELETE",
      }),
    onSuccess: (_data, { serverId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.serverMembers.byServer(serverId),
      });
    },
  });
}

export function useMemberRoles(serverId: string, userId: string) {
  const { data: members } = useServerMembers(serverId);

  return members?.find((m) => m.user === userId)?.expand?.roles ?? [];
}
