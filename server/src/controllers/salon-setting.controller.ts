
import type { Request, Response } from "express";

import {
  updateSalonSettingSchema,
} from "../validators/salon-setting.validator.js";

import {
  getSalonSettings,
  updateSalonSettings,
} from "../services/salon-setting.service.js";

// Get salon settings (Public)
export async function getSettings(
  _req: Request,
  res: Response
) {
  try {
    const settings = await getSalonSettings();

    return res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("Get salon settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve salon settings",
    });
  }
}

// Update salon settings (Admin only)
export async function updateSettings(
  req: Request,
  res: Response
) {
  const validation = updateSalonSettingSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const settings = await updateSalonSettings(validation.data);

    return res.status(200).json({
      success: true,
      message: "Salon settings updated successfully",
      data: settings,
    });
  } catch (error) {
    console.error("Update salon settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update salon settings",
    });
  }
}
