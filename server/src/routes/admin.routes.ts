import { Router } from "express";
import { getDashboardStats } from "../controllers/admin-dashboard.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

router.get(
  "/dashboard/stats",
  authenticate,
  authorize("ADMIN"),
  getDashboardStats
);

export default router;
