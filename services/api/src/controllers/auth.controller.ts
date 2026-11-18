import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";

import {
  createAuthSession,
  createUser,
  findUserByEmail,
  REFRESH_TOKEN_EXPIRES_DAYS,
  revokeRefreshToken,
  rotateRefreshToken,
  verifyAccessToken,
} from "../services/auth.service.js";

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth",
};

function setRefreshCookie(res: Response, token: string) {
  res.cookie("refreshToken", token, {
    ...cookieOptions,
    maxAge: REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie("refreshToken", cookieOptions);
}

export async function signup(req: Request, res: Response) {
  try {
    const parsed = signupSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid signup details",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { fullName, email, password } = parsed.data;

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await createUser(fullName, email, passwordHash);
    const session = await createAuthSession(user);

    setRefreshCookie(res, session.refreshToken);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      accessToken: session.accessToken,
      user: session.user,
    });
  } catch (error) {
    console.error("Signup failed:", error);
    res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid login details",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { email, password } = parsed.data;
    const user = await findUserByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const session = await createAuthSession({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
    });

    setRefreshCookie(res, session.refreshToken);

    res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken: session.accessToken,
      user: session.user,
    });
  } catch (error) {
    console.error("Login failed:", error);
    res.status(500).json({
      success: false,
      message: "Unable to log in",
    });
  }
}

export async function refresh(req: Request, res: Response) {
  try {
    const oldToken = req.cookies?.refreshToken;

    if (!oldToken) {
      res.status(401).json({
        success: false,
        message: "Refresh token is missing",
      });
      return;
    }

    const session = await rotateRefreshToken(oldToken);

    if (!session) {
      clearRefreshCookie(res);
      res.status(401).json({
        success: false,
        message: "Refresh token is invalid or expired",
      });
      return;
    }

    setRefreshCookie(res, session.refreshToken);

    res.status(200).json({
      success: true,
      accessToken: session.accessToken,
      user: session.user,
    });
  } catch (error) {
    console.error("Token refresh failed:", error);
    res.status(500).json({
      success: false,
      message: "Unable to refresh session",
    });
  }
}

export async function logout(req: Request, res: Response) {
  try {
    const token = req.cookies?.refreshToken;

    if (token) {
      await revokeRefreshToken(token);
    }

    clearRefreshCookie(res);

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout failed:", error);
    res.status(500).json({
      success: false,
      message: "Unable to log out",
    });
  }
}

export async function me(req: Request, res: Response) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Access token is missing",
      });
      return;
    }

    const payload = verifyAccessToken(token);

    const user = await findUserByEmail(String(payload.email || ""));

    if (!user || user.id !== payload.sub) {
      res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
    });
  } catch {
    res.status(401).json({
      success: false,
      message: "Access token is invalid or expired",
    });
  }
}
