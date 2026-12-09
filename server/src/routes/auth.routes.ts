import type { AuthRequest } from "../middleware/auth.middleware.js";
import { Router } from "express";
import { login, register } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);

// Get logged-in user's information
router.get(
  "/me",
  authenticate,
  (req: AuthRequest, res) => {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  }
);

// Admin-only test route
router.get(
  "/admin-test",
  authenticate,
  authorize("ADMIN"),
  (req: AuthRequest, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome, Admin!",
      user: req.user,
    });
  }
);

export default router;
