import { Router } from "express";

import {
  getStaffList,
  getStaffDetails,
  createNewStaff,
  updateExistingStaff,
  deactivateExistingStaff,
  assignStaffServices,
} from "../controllers/staff.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Public routes
router.get("/", getStaffList);
router.get("/:id", getStaffDetails);

// Admin routes
router.post("/", authenticate, authorize("ADMIN"), createNewStaff);

router.put("/:id", authenticate, authorize("ADMIN"), updateExistingStaff);

router.patch(
  "/:id/deactivate",
  authenticate,
  authorize("ADMIN"),
  deactivateExistingStaff
);

router.put(
  "/:id/services",
  authenticate,
  authorize("ADMIN"),
  assignStaffServices
);

export default router;