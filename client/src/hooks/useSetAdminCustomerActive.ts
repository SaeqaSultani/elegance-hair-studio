import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { setAdminCustomerActive } from "../api/customer.api";

export function useSetAdminCustomerActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      customerId,
      isActive,
    }: {
      customerId: string;
      isActive: boolean;
    }) => setAdminCustomerActive(customerId, isActive),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "customers"] }),
        queryClient.invalidateQueries({
          queryKey: ["admin", "dashboard", "stats"],
        }),
      ]);
    },
  });
}
