
import type { Request, Response } from "express";

import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  changePasswordSchema
} from "../validators/auth.validator.js";

import {
  loginUser,
  registerUser,
  refreshUserSession,
  logoutUser,
  getCurrentUser,
  updateCurrentUser,
  changeUserPassword
} from "../services/auth.service.js";


import type { AuthRequest } from "../middleware/auth.middleware.js";


const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: (isProduction ? "none" : "lax") as "none" | "lax",
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};


function getRefreshToken(req: Request): string | undefined {
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) {
    return undefined;
  }

  const refreshCookie = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("refreshToken="));

  return refreshCookie?.substring("refreshToken=".length);
}

export async function register(req: Request, res: Response) {
  const validation = registerSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const result = await registerUser(validation.data);
    const { refreshToken, ...responseData } = result;

    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: responseData,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";

    return res.status(
      message === "Email is already registered" ? 409 : 500
    ).json({
      success: false,
      message,
    });
  }
}

export async function login(req: Request, res: Response) {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const result = await loginUser(validation.data);
    const { refreshToken, ...responseData } = result;

    res.cookie("refreshToken", refreshToken, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: responseData,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Login failed";

    return res.status(
      message === "Invalid email or password" ? 401 : 500
    ).json({
      success: false,
      message,
    });
  }
}

export async function refresh(req: Request, res: Response) {
  const refreshToken = getRefreshToken(req);

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: "Refresh token is required",
    });
  }

  try {
    const result = await refreshUserSession(refreshToken);
    const { refreshToken: newRefreshToken, ...responseData } = result;

    res.cookie("refreshToken", newRefreshToken, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: responseData,
    });
  } catch (error) {
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(401).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Could not refresh session",
    });
  }
}

export async function logout(req: Request, res: Response) {
  const refreshToken = getRefreshToken(req);

  try {
    if (refreshToken) {
      await logoutUser(refreshToken);
    }

    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch {
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const user = await getCurrentUser(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found or account is inactive",
      });
    }

    return res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve user information",
    });
  }
}


export async function updateMe(req: AuthRequest, res: Response) {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const validation = updateProfileSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const user = await updateCurrentUser(
      userId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { user },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update profile",
    });
  }
}


export async function changePassword(
  req: AuthRequest,
  res: Response
) {
  const userId = req.user?.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const validation = changePasswordSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    await changeUserPassword(userId, validation.data);

    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Password change failed";

    if (message === "Current password is incorrect") {
      return res.status(400).json({
        success: false,
        message,
      });
    }

    if (message === "User not found or account is inactive") {
      return res.status(401).json({
        success: false,
        message,
      });
    }

    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not change password",
    });
  }
}
