
import { Router } from "express";

import {
  getTimeOffs,
  createStaffTimeOff,
  deleteStaffTimeOff,
} from "../controllers/time-off.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);

router.get(
  "/staff/:staffId",
  authorize("ADMIN", "STAFF"),
  getTimeOffs
);

router.post(
  "/staff/:staffId",
  authorize("ADMIN"),
  createStaffTimeOff
);

router.delete("/:id", authorize("ADMIN"), deleteStaffTimeOff);

export default router;
