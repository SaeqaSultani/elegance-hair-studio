
import type { Request, Response } from "express";

import {
  getAllStaff,
  getAllAdminStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deactivateStaff,
  assignServicesToStaff,
  getMyStaffProfile,
updateMyStaffProfile,
} from "../services/staff.service.js";

import {
  createStaffSchema,
  updateStaffSchema,
  assignServicesSchema,
  updateMyStaffProfileSchema,
} from "../validators/staff.validator.js";

// GET /api/staff
export async function getStaffList(
  _req: Request,
  res: Response
) {
  try {
    const staff = await getAllStaff();

    return res.status(200).json({
      success: true,
      data: staff,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve staff",
    });
  }
}

// GET /api/staff/admin
export async function getAdminStaffList(
  _req: Request,
  res: Response
) {
  try {
    const staff = await getAllAdminStaff();

    return res.status(200).json({
      success: true,
      count: staff.length,
      data: staff,
    });
  } catch (error) {
    console.error("Get Admin Staff Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve staff",
    });
  }
}

// GET /api/staff/:id
export async function getStaffDetails(
  req: Request,
  res: Response
) {
  try {
    const staffId = req.params.id;

    if (typeof staffId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const staff = await getStaffById(staffId);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: staff,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve staff member",
    });
  }
}

// POST /api/staff
export async function createNewStaff(
  req: Request,
  res: Response
) {
  try {
    const validation = createStaffSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const staff = await createStaff(validation.data);

    return res.status(201).json({
      success: true,
      message: "Staff member created successfully",
      data: staff,
    });
    } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Email is already registered") {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message ===
        "One or more services are invalid or inactive"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    console.error("Create Staff Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create staff member",
    });
  }
}

// PUT /api/staff/:id
export async function updateExistingStaff(
  req: Request,
  res: Response
) {
  try {
    const staffId = req.params.id;

    if (typeof staffId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const validation = updateStaffSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const staff = await updateStaff(staffId, validation.data);

    return res.status(200).json({
      success: true,
      message: "Staff member updated successfully",
      data: staff,
    });
 
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Staff member not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === "Active staff member not found" ||
        error.message ===
          "One or more services are invalid or inactive"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    console.error("Update Staff Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update staff member",
    });
  }

}

// PATCH /api/staff/:id/deactivate
export async function deactivateExistingStaff(
  req: Request,
  res: Response
) {
  try {
    const staffId = req.params.id;

    if (typeof staffId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const staff = await deactivateStaff(staffId);

    return res.status(200).json({
      success: true,
      message: "Staff member deactivated successfully",
      data: staff,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to deactivate staff member",
    });
  }
}

// PUT /api/staff/:id/services
export async function assignStaffServices(
  req: Request,
  res: Response
) {
  try {
    const staffId = req.params.id;

    if (typeof staffId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const validation = assignServicesSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const result = await assignServicesToStaff(
      staffId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Services assigned successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message === "Active staff member not found" ||
        error.message === "One or more services are invalid or inactive"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to assign services",
    });
  }
}


import type { AuthRequest } from "../middleware/auth.middleware.js";

// GET /api/staff/me/profile
export async function getMyStaffProfileDetails(
  req: AuthRequest,
  res: Response
) {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const staff = await getMyStaffProfile(userId);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff profile not found or inactive",
      });
    }

    return res.status(200).json({
      success: true,
      data: staff,
    });
  } catch (error) {
    console.error("Get staff profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve staff profile",
    });
  }
}

// PATCH /api/staff/me/profile
export async function updateMyStaffProfileDetails(
  req: AuthRequest,
  res: Response
) {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const validation = updateMyStaffProfileSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const staff = await updateMyStaffProfile(
      userId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Staff profile updated successfully",
      data: staff,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Profile update failed";

    if (message === "Staff profile not found or inactive") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    console.error("Update staff profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update staff profile",
    });
  }
}
