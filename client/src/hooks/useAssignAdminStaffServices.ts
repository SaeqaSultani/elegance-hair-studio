import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { assignAdminStaffServices } from "../api/staff.api";

export function useAssignAdminStaffServices() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      serviceIds,
    }: {
      staffId: string;
      serviceIds: string[];
    }) => assignAdminStaffServices(staffId, serviceIds),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "staff"] }),
        queryClient.invalidateQueries({ queryKey: ["staff"] }),
      ]);
    },
  });
}
