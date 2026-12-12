
import bcrypt from "bcryptjs";
import { randomBytes, createHash } from "node:crypto";

import { prisma } from "../config/database.js";
import { generateAccessToken } from "../utils/jwt.js";

import type {
  RegisterInput,
  LoginInput,
  UpdateProfileInput,
    ChangePasswordInput,
} from "../validators/auth.validator.js";

const REFRESH_TOKEN_DAYS = 7;

function hashRefreshToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function createSession(userId: string, role: string) {
  const accessToken = generateAccessToken(userId, role);

  // Generate a secure random refresh token
  const refreshToken = randomBytes(64).toString("hex");

  // Store only its hash in the database
  const tokenHash = hashRefreshToken(refreshToken);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_DAYS);

  await prisma.refreshToken.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
  };
}

export async function registerUser(data: RegisterInput) {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error("Email is already registered");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const user = await prisma.user.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      passwordHash,
      phone: data.phone,
      role: "CUSTOMER",
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
    },
  });

  const session = await createSession(user.id, user.role);

  return {
    user,
    ...session,
  };
}

export async function loginUser(data: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user || !user.isActive) {
    throw new Error("Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(
    data.password,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw new Error("Invalid email or password");
  }

  const session = await createSession(user.id, user.role);

  return {
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    },
    ...session,
  };
}

export async function refreshUserSession(refreshToken: string) {
  const tokenHash = hashRefreshToken(refreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!storedToken) {
    throw new Error("Invalid refresh token");
  }

  // Detect reuse of an already revoked token
  if (storedToken.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: {
        userId: storedToken.userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    throw new Error("Refresh token has already been used");
  }

  if (
    storedToken.expiresAt <= new Date() ||
    !storedToken.user.isActive
  ) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });

    throw new Error("Refresh token expired or account is inactive");
  }

  // Revoke the old token before issuing a new session
  const revokeResult = await prisma.refreshToken.updateMany({
    where: {
      id: storedToken.id,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    data: {
      revokedAt: new Date(),
    },
  });

  if (revokeResult.count !== 1) {
    throw new Error("Refresh token is no longer valid");
  }

  return createSession(
    storedToken.user.id,
    storedToken.user.role
  );
}

export async function logoutUser(refreshToken: string) {
  const tokenHash = hashRefreshToken(refreshToken);

  await prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}


export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}


export async function updateCurrentUser(
  userId: string,
  data: UpdateProfileInput
) {
  const user = await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      ...(data.fullName !== undefined && {
        fullName: data.fullName,
      }),
      ...(data.phone !== undefined && {
        phone: data.phone || null,
      }),
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
    },
  });

  return user;
}



export async function changeUserPassword(
  userId: string,
  data: ChangePasswordInput
) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      passwordHash: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    throw new Error("User not found or account is inactive");
  }

  const passwordMatches = await bcrypt.compare(
    data.currentPassword,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw new Error("Current password is incorrect");
  }

  const newPasswordHash = await bcrypt.hash(
    data.newPassword,
    12
  );

  await prisma.$transaction([
    prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        passwordHash: newPasswordHash,
      },
    }),

    prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    }),
  ]);

  return {
    message: "Password changed successfully",
  };
}
