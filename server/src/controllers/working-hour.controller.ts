
import type { Request, Response } from "express";

import {
  getStaffWorkingHours,
  saveWorkingHour,
  deleteWorkingHour,
} from "../services/working-hour.service.js";
import { getMyStaffProfile } from "../services/staff.service.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createWorkingHourSchema,
  staffIdSchema,
  workingHourIdSchema,
} from "../validators/working-hour.validator.js";

// Get all working hours for a staff member
export async function getWorkingHours(
  req: AuthRequest,
  res: Response
) {
  try {
    const validation = staffIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    if (req.user?.role === "STAFF") {
      const staffProfile = await getMyStaffProfile(req.user.userId);

      if (!staffProfile || staffProfile.id !== validation.data.staffId) {
        return res.status(403).json({
          success: false,
          message: "You can only view your own working hours",
        });
      }
    }

    const workingHours = await getStaffWorkingHours(validation.data.staffId);

    return res.status(200).json({
      success: true,
      data: workingHours,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve working hours",
    });
  }
}

// Create or update working hours
export async function saveStaffWorkingHour(
  req: Request,
  res: Response
) {
  try {
    const staffValidation = staffIdSchema.safeParse(req.params);

    if (!staffValidation.success) {
      return res.status(400).json({
        success: false,
        errors: staffValidation.error.flatten(),
      });
    }

    const dataValidation = createWorkingHourSchema.safeParse(
      req.body
    );

    if (!dataValidation.success) {
      return res.status(400).json({
        success: false,
        errors: dataValidation.error.flatten(),
      });
    }

    const workingHour = await saveWorkingHour(
      staffValidation.data.staffId,
      dataValidation.data
    );

    return res.status(200).json({
      success: true,
      message: "Working hours saved successfully",
      data: workingHour,
    });
  } catch (error) {
   
    console.error("Save Working Hours Error:", error);

  if (
    error instanceof Error &&
    error.message === "Active staff member not found"
  ) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Failed to save working hours",
  });
  }
}

// Delete working hours
export async function deleteStaffWorkingHour(
  req: Request,
  res: Response
) {
  try {
    const validation = workingHourIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    await deleteWorkingHour(validation.data.id);

    return res.status(200).json({
      success: true,
      message: "Working hours deleted successfully",
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Working hours not found",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete working hours",
    });
  }
}
