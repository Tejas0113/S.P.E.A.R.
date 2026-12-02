import crypto from "crypto";
import { Router, Response } from "express";
import {
  getDb,
  hashPassword,
  verifyPassword,
  mapUserRow,
} from "../db/database";
import {
  AuthenticatedRequest,
  createSession,
  deleteSession,
  setSessionCookie,
  clearSessionCookie,
} from "../middleware/auth";

const router = Router();

const VALID_ROLES = new Set(["student", "parent", "senior", "admin"]);

router.post("/signup", (req: AuthenticatedRequest, res: Response) => {
  const { email, password, displayName, role } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const trimmedName = typeof displayName === "string" ? displayName.trim() : "";

  if (!normalizedEmail || !password || !trimmedName) {
    return res.status(400).json({ error: "Missing required fields (email, password, displayName)" });
  }
  if (typeof password !== "string" || password.length < 4) {
    return res.status(400).json({ error: "Password must be at least 4 characters long" });
  }

  const db = getDb();
  const existing = db.prepare("SELECT uid FROM users WHERE LOWER(email) = ?").get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const safeRole = VALID_ROLES.has(role) ? role : "student";
  const uid = "user_" + crypto.randomUUID().slice(0, 12);
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (uid, email, password_hash, display_name, role, score, reports_filed_count, theme, notifications_enabled, sms_alerts_enabled, language, created_at)
    VALUES (?, ?, ?, ?, ?, 0, 0, 'dark', 1, 0, 'en', ?)
  `).run(uid, normalizedEmail, hashPassword(password), trimmedName, safeRole, createdAt);

  const { token } = createSession(uid);
  setSessionCookie(res, token);

  const createdRow = db.prepare("SELECT * FROM users WHERE uid = ?").get(uid);
  return res.status(201).json(mapUserRow(createdRow));
});

router.post("/signin", (req: AuthenticatedRequest, res: Response) => {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedEmail || !password) {
    return res.status(400).json({ error: "Missing email or password" });
  }

  const db = getDb();
  const userRow = db.prepare("SELECT * FROM users WHERE LOWER(email) = ?").get(normalizedEmail) as any;
  if (!userRow || !verifyPassword(String(password), userRow.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const { token } = createSession(userRow.uid);
  setSessionCookie(res, token);

  return res.status(200).json(mapUserRow(userRow));
});

router.post("/guest", (_req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const guestRow = db.prepare("SELECT * FROM users WHERE uid = ?").get("guest-judge-001") as any;
  if (!guestRow) {
    return res.status(500).json({ error: "Guest profile unavailable" });
  }

  const { token } = createSession(guestRow.uid);
  setSessionCookie(res, token);

  return res.status(200).json(mapUserRow(guestRow));
});

router.post("/logout", (req: AuthenticatedRequest, res: Response) => {
  if (req.sessionToken) {
    deleteSession(req.sessionToken);
  }
  clearSessionCookie(res);
  return res.json({ success: true });
});

router.get("/me", (req: AuthenticatedRequest, res: Response) => {
  return res.json(req.user ?? null);
});

export default router;
