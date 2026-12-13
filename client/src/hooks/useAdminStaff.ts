import { useQuery } from "@tanstack/react-query";
import { getAdminStaff } from "../api/staff.api";

export function useAdminStaff() {
  return useQuery({
    queryKey: ["admin", "staff"],
    queryFn: getAdminStaff,
    staleTime: 30 * 1000,
  });
}
