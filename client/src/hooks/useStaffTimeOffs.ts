import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createStaffTimeOff,
  deleteStaffTimeOff,
  getStaffTimeOffs,
} from "../api/time-off.api";
import type { CreateTimeOffPayload } from "../types/staff-schedule";

export function useStaffTimeOffs(staffId: string | undefined) {
  return useQuery({
    queryKey: ["time-offs", staffId],
    queryFn: () => {
      if (!staffId) throw new Error("Staff member is required");
      return getStaffTimeOffs(staffId);
    },
    enabled: Boolean(staffId),
    staleTime: 30 * 1000,
  });
}

export function useCreateStaffTimeOff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      payload,
    }: {
      staffId: string;
      payload: CreateTimeOffPayload;
    }) => createStaffTimeOff(staffId, payload),
    onSuccess: async (_timeOff, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["time-offs", variables.staffId],
      });
    },
  });
}

export function useDeleteStaffTimeOff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: { id: string; staffId: string }) =>
      deleteStaffTimeOff(variables.id),
    onSuccess: async (_result, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["time-offs", variables.staffId],
      });
    },
  });
}
