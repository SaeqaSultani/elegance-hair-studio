import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { setAdminServiceActive } from "../api/service.api";

export function useSetAdminServiceActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      serviceId,
      isActive,
    }: {
      serviceId: string;
      isActive: boolean;
    }) => setAdminServiceActive(serviceId, isActive),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "services"] }),
        queryClient.invalidateQueries({ queryKey: ["services"] }),
        queryClient.invalidateQueries({
          queryKey: ["admin", "dashboard", "stats"],
        }),
      ]);
    },
  });
}
