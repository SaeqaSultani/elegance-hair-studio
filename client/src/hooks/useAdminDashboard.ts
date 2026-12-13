import { useQuery } from "@tanstack/react-query";
import { getAdminDashboardStats } from "../api/admin-dashboard.api";

export function useAdminDashboard() {
  return useQuery({
    queryKey: ["admin", "dashboard", "stats"],
    queryFn: getAdminDashboardStats,
    staleTime: 60 * 1000,
  });
}
