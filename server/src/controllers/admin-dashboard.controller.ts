import type { Request, Response } from "express";
import { getAdminDashboardStats } from "../services/admin-dashboard.service.js";

export async function getDashboardStats(
  _req: Request,
  res: Response
) {
  try {
    const stats = await getAdminDashboardStats();

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Get Admin Dashboard Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve admin dashboard statistics",
    });
  }
}
