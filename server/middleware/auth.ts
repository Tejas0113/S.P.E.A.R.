import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { getDb, mapUserRow } from "../db/database";
import { UserProfile } from "../../src/types";

export const SESSION_COOKIE_NAME = "spear_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface AuthenticatedRequest extends Request {
  user?: UserProfile | null;
  sessionToken?: string | null;
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const pair of cookieHeader.split(";")) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

export function createSession(userId: string): { token: string; expiresAt: string } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();

  db.prepare(
    "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).run(token, userId, expiresAt, now.toISOString());

  return { token, expiresAt };
}

export function deleteSession(token: string): void {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_MS,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
}

export function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function attachUser(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  req.user = null;
  req.sessionToken = null;

  const token = extractSessionToken(req);
  if (!token) {
    return next();
  }

  try {
    const db = getDb();
    const sessionRow = db
      .prepare("SELECT token, user_id, expires_at FROM sessions WHERE token = ?")
      .get(token) as { token: string; user_id: string; expires_at: string } | undefined;

    if (!sessionRow) {
      return next();
    }

    if (new Date(sessionRow.expires_at).getTime() <= Date.now()) {
      db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
      return next();
    }

    const userRow = db.prepare("SELECT * FROM users WHERE uid = ?").get(sessionRow.user_id);
    if (userRow) {
      req.user = mapUserRow(userRow);
      req.sessionToken = token;
    }
  } catch (error) {
    console.error("Session lookup error:", error);
  }

  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}
