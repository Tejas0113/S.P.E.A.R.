import crypto from "crypto";
import { Router, Response } from "express";
import { isAiKeyConfigured } from "../config/env";
import {
  getDb,
  mapContactRow,
  mapNewsRow,
  mapFeedbackRow,
  mapUserRow,
} from "../db/database";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";

const router = Router();

const VALID_ROLES = new Set(["student", "parent", "senior", "admin"]);
const VALID_THEMES = new Set(["dark", "light"]);
const VALID_LANGUAGES = new Set(["en", "es", "hi"]);

router.get("/health", (_req, res: Response) => {
  const db = getDb();
  db.prepare("SELECT 1").get();
  const usersCount = (db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number }).cnt;
  const incidentsCount = (db.prepare("SELECT COUNT(*) as cnt FROM incidents").get() as { cnt: number }).cnt;
  const analysesCount = (db.prepare("SELECT COUNT(*) as cnt FROM scam_analyses").get() as { cnt: number }).cnt;
  const lessonsCount = (db.prepare("SELECT COUNT(*) as cnt FROM lessons").get() as { cnt: number }).cnt;

  res.json({
    status: "ok",
    database: "sqlite-connected",
    aiConfigured: isAiKeyConfigured(),
    stats: {
      users: usersCount,
      incidents: incidentsCount,
      analyses: analysesCount,
      lessons: lessonsCount,
    },
  });
});

router.get("/contacts", (_req, res: Response) => {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM emergency_contacts").all();
  res.json(rows.map(mapContactRow));
});

router.get("/news", (_req, res: Response) => {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM news_alerts ORDER BY date DESC").all();
  res.json(rows.map(mapNewsRow));
});

router.get("/feedback", (_req, res: Response) => {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM feedback ORDER BY created_at DESC, date DESC").all();
  res.json(rows.map(mapFeedbackRow));
});

router.post("/feedback", (req: AuthenticatedRequest, res: Response) => {
  const { name, role, rating, comment } = req.body || {};
  const numericRating = Number(rating);

  if (!comment || typeof comment !== "string" || !comment.trim() || Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: "Valid rating (1-5) and comment are required" });
  }

  const db = getDb();
  const id = "feed_" + crypto.randomUUID().slice(0, 10);
  const date = new Date().toISOString().split("T")[0];
  const createdAt = new Date().toISOString();
  const safeName = (typeof name === "string" && name.trim()) || req.user?.displayName || "Anonymous Defender";
  const safeRole = (typeof role === "string" && role.trim()) || req.user?.role || "Guest";

  db.prepare(`
    INSERT INTO feedback (id, user_id, name, role, rating, comment, date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user ? req.user.uid : null, safeName, safeRole, Math.round(numericRating), comment.trim(), date, createdAt);

  const inserted = db.prepare("SELECT * FROM feedback WHERE id = ?").get(id);
  return res.status(201).json(mapFeedbackRow(inserted));
});

router.put("/settings", requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { theme, notificationsEnabled, smsAlertsEnabled, language, displayName, role } = req.body || {};
  const current = req.user!;

  const nextTheme = VALID_THEMES.has(theme) ? theme : current.settings.theme;
  const nextNotifications =
    notificationsEnabled !== undefined ? Boolean(notificationsEnabled) : current.settings.notificationsEnabled;
  const nextSms = smsAlertsEnabled !== undefined ? Boolean(smsAlertsEnabled) : current.settings.smsAlertsEnabled;
  const nextLanguage = VALID_LANGUAGES.has(language) ? language : current.settings.language;
  const nextName =
    typeof displayName === "string" && displayName.trim().length > 0
      ? displayName.trim()
      : current.displayName;
  const nextRole = VALID_ROLES.has(role) ? role : current.role;

  const db = getDb();
  db.prepare(`
    UPDATE users
    SET display_name = ?, role = ?, theme = ?, notifications_enabled = ?, sms_alerts_enabled = ?, language = ?
    WHERE uid = ?
  `).run(
    nextName,
    nextRole,
    nextTheme,
    nextNotifications ? 1 : 0,
    nextSms ? 1 : 0,
    nextLanguage,
    current.uid
  );

  const updated = db.prepare("SELECT * FROM users WHERE uid = ?").get(current.uid);
  return res.json(mapUserRow(updated));
});

export default router;
