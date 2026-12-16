import { createHash, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/env.js";
import * as authModel from "../models/auth.model.js";
import { AppError } from "../utils/appError.js";
import { readCookie, SESSION_COOKIE } from "../utils/cookies.js";

export const SESSION_DURATION_SECONDS = 8 * 60 * 60;
const AUTH_ISSUER = "sefar-api";
const AUTH_AUDIENCE = "sefar-web";
const DUMMY_PASSWORD_HASH = await bcrypt.hash(randomUUID(), 12);

export class AuthenticationError extends Error {
  constructor() {
    super("Email or password is incorrect.");
    this.name = "AuthenticationError";
    this.status = 401;
  }
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function toPublicUser(user) {
  return {
    id: user.id,
    _id: user.id,
    fullName: user.full_name,
    username: user.username || user.full_name,
    email: user.email,
    role: user.role,
    isAdmin: user.role === "admin",
  };
}

async function createAuthenticatedSession(user) {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  const token = jwt.sign({ sessionId, role: user.role }, getJwtSecret(), {
    subject: user.id,
    issuer: AUTH_ISSUER,
    audience: AUTH_AUDIENCE,
    expiresIn: SESSION_DURATION_SECONDS,
  });

  await authModel.createSession({
    id: sessionId,
    userId: user.id,
    tokenHash: hashToken(token),
    expiresAt,
  });

  return { token, user: toPublicUser(user), maxAge: SESSION_DURATION_SECONDS };
}

export async function login(input) {
  const user = await authModel.findUserForLogin(input.identifier);
  const passwordMatches = await bcrypt.compare(input.password, user?.password_hash || DUMMY_PASSWORD_HASH);
  if (!user || !passwordMatches || user.status !== "active") {
    throw new AuthenticationError();
  }
  return createAuthenticatedSession(user);
}

export async function register(input) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  try {
    const user = await authModel.createCustomer({
      fullName: input.username,
      username: input.username.toLowerCase(),
      email: input.email.toLowerCase(),
      phone: input.phone?.trim() || null,
      city: input.city?.trim() || null,
      country: input.country?.trim() || "Ethiopia",
      passwordHash,
    });
    return createAuthenticatedSession(user);
  } catch (error) {
    if (error && typeof error === "object" && error.code === "23505") {
      throw new AppError(409, "ACCOUNT_ALREADY_EXISTS", "That email or username is already registered.");
    }
    throw error;
  }
}

async function readSession(token) {
  let claims;
  try {
    const verified = jwt.verify(token, getJwtSecret(), {
      issuer: AUTH_ISSUER,
      audience: AUTH_AUDIENCE,
    });
    if (typeof verified === "string") return null;
    claims = verified;
  } catch {
    return null;
  }

  if (typeof claims.sub !== "string" || typeof claims.sessionId !== "string") {
    return null;
  }

  const user = await authModel.findActiveSession(claims.sessionId, hashToken(token));
  if (!user || user.id !== claims.sub || user.role !== claims.role) {
    return null;
  }
  return user;
}

export async function authenticateRequest(request) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  return readSession(token);
}

export async function logout(request) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return;

  const user = await readSession(token);
  if (!user) return;

  const decoded = jwt.decode(token);
  if (decoded && typeof decoded !== "string" && typeof decoded.sessionId === "string") {
    await authModel.revokeSession(decoded.sessionId, hashToken(token));
  }
}
