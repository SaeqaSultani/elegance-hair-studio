
import { Router } from "express";

import {
  getTimeOffs,
  createStaffTimeOff,
  deleteStaffTimeOff,
} from "../controllers/time-off.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Only Admin can manage staff time off
router.use(authenticate, authorize("ADMIN"));

// Get all time off records for a staff member
router.get("/staff/:staffId", getTimeOffs);

// Create a time off record
router.post("/staff/:staffId", createStaffTimeOff);

// Delete a time off record
router.delete("/:id", deleteStaffTimeOff);

export default router;
