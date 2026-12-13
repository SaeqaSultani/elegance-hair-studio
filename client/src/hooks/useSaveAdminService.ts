import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createAdminService,
  updateAdminService,
} from "../api/service.api";
import type { ServicePayload } from "../types/service";

export function useSaveAdminService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      serviceId,
      payload,
    }: {
      serviceId?: string;
      payload: ServicePayload;
    }) =>
      serviceId
        ? updateAdminService(serviceId, payload)
        : createAdminService(payload),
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
