import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  updateSalonSettings,
  type UpdateSalonSettingsPayload,
} from "../api/salon-setting.api";

export function useUpdateSalonSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateSalonSettingsPayload) =>
      updateSalonSettings(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["salon-settings"] }),
        queryClient.invalidateQueries({
          queryKey: ["admin", "dashboard", "stats"],
        }),
      ]);
    },
  });
}
