
import { Router } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  login,
  register,
  refresh,
  logout,
  getMe,
  updateMe,
  changePassword
} from "../controllers/auth.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);

// Get logged-in user's information
router.get("/me", authenticate, getMe);

router.patch("/me", authenticate, updateMe);

router.patch(
  "/change-password",
  authenticate,
  changePassword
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
