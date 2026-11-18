import { randomBytes, createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";

import { db } from "../db/index.js";
import { users } from "../db/schema/users.js";
import { refreshTokens } from "../db/schema/refreshTokens.js";

const ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_SECRET;

if (!ACCESS_TOKEN_SECRET) {
  throw new Error("JWT_ACCESS_SECRET is not configured");
}

const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN || "15m";

const REFRESH_TOKEN_EXPIRES_DAYS = Number(
  process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7,
);

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
}

function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function createAccessToken(user: AuthUser): string {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
    },
    ACCESS_TOKEN_SECRET!,
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"] },
  );
}

function createRefreshToken(): string {
  return randomBytes(64).toString("hex");
}

function getRefreshTokenExpiry(): Date {
  return new Date(
    Date.now() + REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  );
}

export async function createAuthSession(user: AuthUser) {
  const refreshToken = createRefreshToken();

  await db.insert(refreshTokens).values({
    userId: user.id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: getRefreshTokenExpiry(),
  });

  return {
    accessToken: createAccessToken(user),
    refreshToken,
    user,
  };
}

export async function findUserByEmail(email: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);

  return user;
}

export async function createUser(
  fullName: string,
  email: string,
  passwordHash: string,
) {
  const [user] = await db
    .insert(users)
    .values({
      fullName,
      email: email.toLowerCase(),
      passwordHash,
    })
    .returning({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
    });

  return user;
}

export async function rotateRefreshToken(oldToken: string) {
  const tokenHash = hashRefreshToken(oldToken);

  const [storedToken] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, tokenHash))
    .limit(1);

  if (
    !storedToken ||
    storedToken.revokedAt ||
    storedToken.expiresAt.getTime() <= Date.now()
  ) {
    return null;
  }

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
    })
    .from(users)
    .where(eq(users.id, storedToken.userId))
    .limit(1);

  if (!user) {
    return null;
  }

  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.id, storedToken.id));

  return createAuthSession(user);
}

export async function revokeRefreshToken(token: string): Promise<void> {
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.tokenHash, hashRefreshToken(token)));
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, ACCESS_TOKEN_SECRET!) as jwt.JwtPayload;
}

export { REFRESH_TOKEN_EXPIRES_DAYS };
