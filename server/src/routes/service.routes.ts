
import { Router } from "express";

import {
  getServices,
  getAdminServices,
  getService,
  createNewService,
  updateExistingService,
  deactivateExistingService,
  activateExistingService,
} from "../controllers/service.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Public routes
router.get("/", getServices);

// Admin: Include inactive services in the management list
router.get(
  "/admin",
  authenticate,
  authorize("ADMIN"),
  getAdminServices
);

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

router.patch(
  "/:id/activate",
  authenticate,
  authorize("ADMIN"),
  activateExistingService
);

export default router;
