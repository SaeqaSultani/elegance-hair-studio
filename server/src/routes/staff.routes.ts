import { Router } from "express";

import {
  getStaffList,
  getAdminStaffList,
  getStaffDetails,
  createNewStaff,
  updateExistingStaff,
  deactivateExistingStaff,
  assignStaffServices,
  getMyStaffProfileDetails,
updateMyStaffProfileDetails,
} from "../controllers/staff.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Staff's own profile routes
router.get(
  "/me/profile",
  authenticate,
  authorize("STAFF"),
  getMyStaffProfileDetails
);

router.patch(
  "/me/profile",
  authenticate,
  authorize("STAFF"),
  updateMyStaffProfileDetails
);

// Public routes
router.get("/", getStaffList);

// Admin: Include inactive staff profiles
router.get(
  "/admin",
  authenticate,
  authorize("ADMIN"),
  getAdminStaffList
);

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