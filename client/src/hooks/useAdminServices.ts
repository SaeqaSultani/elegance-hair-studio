import { useQuery } from "@tanstack/react-query";
import { getAdminServices } from "../api/service.api";

export function useAdminServices() {
  return useQuery({
    queryKey: ["admin", "services"],
    queryFn: getAdminServices,
    staleTime: 30 * 1000,
  });
}
