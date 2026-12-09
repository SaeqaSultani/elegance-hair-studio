
import { Router } from "express";

import {
  getWorkingHours,
  saveStaffWorkingHour,
  deleteStaffWorkingHour,
} from "../controllers/working-hour.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// All routes require ADMIN authentication
router.use(authenticate, authorize("ADMIN"));

// Get working hours for a staff member
router.get("/staff/:staffId", getWorkingHours);

// Create or update working hours
router.put("/staff/:staffId", saveStaffWorkingHour);

// Delete a working hour
router.delete("/:id", deleteStaffWorkingHour);

export default router;
