
import { Router } from "express";

import {
  getServices,
  getService,
  createNewService,
  updateExistingService,
  deactivateExistingService,
} from "../controllers/service.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Public routes
router.get("/", getServices);
router.get("/:id", getService);

// Admin-only routes
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  createNewService
);

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  updateExistingService
);

router.patch(
  "/:id/deactivate",
  authenticate,
  authorize("ADMIN"),
  deactivateExistingService
);

export default router;
