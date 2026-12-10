import { pb } from "@/lib/pocketbase";
import { queryKeys } from "@/lib/querykeys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useCreateGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userIds,
      name,
    }: {
      userIds: string[];
      name?: string;
    }) => {
      const res = await pb.send<{ conversationId: string }>("/api/dms/group", {
        method: "POST",
        body: { userIds, name },
      });
      return res.conversationId;
    },
    onSuccess: () => {
      toast.success("Group created");
      return queryClient.invalidateQueries({
        queryKey: queryKeys.conversations.all(),
      });
    },
  });
}

export function useEditGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      conversationId,
      userIds,
      name,
    }: {
      conversationId: string;
      userIds: string[];
      name?: string;
    }) => {
      const res = await pb.send<{ conversationId: string }>(
        `/api/dms/group/${conversationId}`,
        {
          method: "PATCH",
          body: { userIds, name },
        },
      );
      return res.conversationId;
    },
    onSuccess: () => {
      toast.success("Group updated");
      return queryClient.invalidateQueries({
        queryKey: queryKeys.conversations.all(),
      });
    },
  });
}
