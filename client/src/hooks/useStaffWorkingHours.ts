import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getStaffWorkingHours,
  saveStaffWorkingHour,
} from "../api/working-hour.api";
import type { SaveWorkingHourPayload } from "../types/staff-schedule";

export function useStaffWorkingHours(staffId: string | undefined) {
  return useQuery({
    queryKey: ["working-hours", staffId],
    queryFn: () => {
      if (!staffId) throw new Error("Staff member is required");
      return getStaffWorkingHours(staffId);
    },
    enabled: Boolean(staffId),
    staleTime: 30 * 1000,
  });
}

export function useSaveStaffWorkingHour() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      payload,
    }: {
      staffId: string;
      payload: SaveWorkingHourPayload;
    }) => saveStaffWorkingHour(staffId, payload),
    onSuccess: async (_workingHour, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["working-hours", variables.staffId],
      });
    },
  });
}
