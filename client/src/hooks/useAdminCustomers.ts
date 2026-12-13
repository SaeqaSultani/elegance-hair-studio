import { useQuery } from "@tanstack/react-query";
import { getAdminCustomers } from "../api/customer.api";

export function useAdminCustomers() {
  return useQuery({
    queryKey: ["admin", "customers"],
    queryFn: getAdminCustomers,
    staleTime: 30 * 1000,
  });
}
