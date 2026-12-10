
import { Router } from "express";

import {
  getSettings,
  updateSettings,
} from "../controllers/salon-setting.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Public: Get salon settings
router.get("/", getSettings);

// Admin only: Update salon settings
router.put(
  "/",
  authenticate,
  authorize("ADMIN"),
  updateSettings
);

export default router;
