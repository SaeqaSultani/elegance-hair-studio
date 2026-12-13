
import { Router } from "express";

import {
  getWorkingHours,
  saveStaffWorkingHour,
  deleteStaffWorkingHour,
} from "../controllers/working-hour.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);

router.get(
  "/staff/:staffId",
  authorize("ADMIN", "STAFF"),
  getWorkingHours
);

router.put(
  "/staff/:staffId",
  authorize("ADMIN"),
  saveStaffWorkingHour
);

router.delete("/:id", authorize("ADMIN"), deleteStaffWorkingHour);

export default router;
