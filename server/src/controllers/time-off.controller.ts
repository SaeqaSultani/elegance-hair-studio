
import type { Request, Response } from "express";

import {
  getStaffTimeOffs,
  createTimeOff,
  deleteTimeOff,
} from "../services/time-off.service.js";
import { getMyStaffProfile } from "../services/staff.service.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createTimeOffSchema,
  staffIdSchema,
  timeOffIdSchema,
} from "../validators/time-off.validator.js";

// Get all time off records for a staff member
export async function getTimeOffs(req: AuthRequest, res: Response) {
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
          message: "You can only view your own time off records",
        });
      }
    }

    const timeOffs = await getStaffTimeOffs(validation.data.staffId);

    return res.status(200).json({
      success: true,
      data: timeOffs,
    });
  } catch (error) {
    console.error("Get Time Off Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve time off records",
    });
  }
}

// Create a time off record
export async function createStaffTimeOff(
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

    const dataValidation = createTimeOffSchema.safeParse(req.body);

    if (!dataValidation.success) {
      return res.status(400).json({
        success: false,
        errors: dataValidation.error.flatten(),
      });
    }

    const timeOff = await createTimeOff(
      staffValidation.data.staffId,
      dataValidation.data
    );

    return res.status(201).json({
      success: true,
      message: "Time off created successfully",
      data: timeOff,
    });
  } catch (error) {
    console.error("Create Time Off Error:", error);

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
      message: "Failed to create time off",
    });
  }
}

// Delete a time off record
export async function deleteStaffTimeOff(
  req: Request,
  res: Response
) {
  try {
    const validation = timeOffIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    await deleteTimeOff(validation.data.id);

    return res.status(200).json({
      success: true,
      message: "Time off deleted successfully",
    });
  } catch (error) {
    console.error("Delete Time Off Error:", error);

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Time off record not found",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete time off",
    });
  }
}
