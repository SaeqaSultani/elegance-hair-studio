import api from "./axios";
import type { AdminDashboardStats } from "../types/admin-dashboard";

type DashboardStatsResponse = {
  success: boolean;
  data: AdminDashboardStats;
};

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const response = await api.get<DashboardStatsResponse>(
    "/admin/dashboard/stats"
  );

  if (!response.data.success || !response.data.data) {
    throw new Error("Invalid admin dashboard response");
  }

  return response.data.data;
}
