import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { setAdminStaffActive } from "../api/staff.api";

export function useSetAdminStaffActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      isActive,
    }: {
      staffId: string;
      isActive: boolean;
    }) => setAdminStaffActive(staffId, isActive),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "staff"] }),
        queryClient.invalidateQueries({ queryKey: ["staff"] }),
        queryClient.invalidateQueries({
          queryKey: ["admin", "dashboard", "stats"],
        }),
      ]);
    },
  });
}
