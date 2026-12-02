import crypto from "crypto";
import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import {
  seedLessons,
  seedContacts,
  seedIncidents,
  seedNews,
  seedFeedback,
} from "./seeds";
import {
  UserProfile,
  Lesson,
  IncidentReport,
  EmergencyContact,
  NewsAlert,
  FeedbackItem,
  ScamAnalysis,
} from "../../src/types";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

let dbInstance: DatabaseSync | null = null;
let currentDbPath: string = "";

export function initDatabase(dbPath: string): DatabaseSync {
  if (dbInstance && currentDbPath === dbPath) {
    return dbInstance;
  }

  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }

  if (dbPath !== ":memory:") {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      uid TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      score INTEGER NOT NULL DEFAULT 0,
      reports_filed_count INTEGER NOT NULL DEFAULT 0,
      theme TEXT NOT NULL DEFAULT 'dark',
      notifications_enabled INTEGER NOT NULL DEFAULT 1,
      sms_alerts_enabled INTEGER NOT NULL DEFAULT 0,
      language TEXT NOT NULL DEFAULT 'en',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(uid) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      video_url TEXT NOT NULL,
      prevention_tactics_json TEXT NOT NULL,
      quiz_json TEXT NOT NULL,
      xp_reward INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_completions (
      user_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      PRIMARY KEY (user_id, lesson_id),
      FOREIGN KEY (user_id) REFERENCES users(uid) ON DELETE CASCADE,
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      type TEXT NOT NULL,
      location TEXT NOT NULL,
      lat REAL,
      lng REAL,
      date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      government_ref_id TEXT,
      severity TEXT NOT NULL DEFAULT 'Medium',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(uid) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      number TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      hours TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS news_alerts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      type TEXT NOT NULL,
      date TEXT NOT NULL,
      source TEXT NOT NULL,
      severity TEXT NOT NULL,
      url TEXT
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(uid) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS scam_analyses (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      input_text TEXT NOT NULL,
      risk_score INTEGER NOT NULL,
      verdict TEXT NOT NULL,
      scam_type TEXT NOT NULL,
      confidence INTEGER NOT NULL,
      danger_signs_json TEXT NOT NULL,
      tactics_used_json TEXT NOT NULL,
      safety_recommendations_json TEXT NOT NULL,
      explanation TEXT NOT NULL,
      is_ai_fallback INTEGER NOT NULL DEFAULT 0,
      is_key_missing INTEGER NOT NULL DEFAULT 0,
      analyzed_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(uid) ON DELETE SET NULL
    );
  `);

  seedInitialData(db);

  dbInstance = db;
  currentDbPath = dbPath;
  return db;
}

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    throw new Error("Database has not been initialized. Call initDatabase() first.");
  }
  return dbInstance;
}

export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    currentDbPath = "";
  }
}

function seedInitialData(db: DatabaseSync): void {
  const lessonCount = (db.prepare("SELECT COUNT(*) as cnt FROM lessons").get() as { cnt: number }).cnt;
  if (lessonCount === 0) {
    const insertLesson = db.prepare(`
      INSERT INTO lessons (id, title, category, difficulty, summary, content, video_url, prevention_tactics_json, quiz_json, xp_reward)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const l of seedLessons) {
      insertLesson.run(
        l.id,
        l.title,
        l.category,
        l.difficulty,
        l.summary,
        l.content,
        l.videoUrl,
        JSON.stringify(l.preventionTactics),
        JSON.stringify(l.quiz),
        l.xpReward
      );
    }
  }

  const contactCount = (db.prepare("SELECT COUNT(*) as cnt FROM emergency_contacts").get() as { cnt: number }).cnt;
  if (contactCount === 0) {
    const insertContact = db.prepare(`
      INSERT INTO emergency_contacts (id, name, category, number, description, location, hours)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of seedContacts) {
      insertContact.run(c.id, c.name, c.category, c.number, c.description, c.location, c.hours);
    }
  }

  const incidentCount = (db.prepare("SELECT COUNT(*) as cnt FROM incidents").get() as { cnt: number }).cnt;
  if (incidentCount === 0) {
    const insertIncident = db.prepare(`
      INSERT INTO incidents (id, user_id, title, description, type, location, lat, lng, date, status, government_ref_id, severity, created_at)
      VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const inc of seedIncidents) {
      insertIncident.run(
        inc.id,
        inc.title,
        inc.description,
        inc.type,
        inc.location,
        inc.lat ?? null,
        inc.lng ?? null,
        inc.date,
        inc.status,
        inc.governmentRefId ?? null,
        inc.severity,
        new Date().toISOString()
      );
    }
  }

  const newsCount = (db.prepare("SELECT COUNT(*) as cnt FROM news_alerts").get() as { cnt: number }).cnt;
  if (newsCount === 0) {
    const insertNews = db.prepare(`
      INSERT INTO news_alerts (id, title, content, type, date, source, severity, url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const n of seedNews) {
      insertNews.run(n.id, n.title, n.content, n.type, n.date, n.source, n.severity, n.url ?? null);
    }
  }

  const feedbackCount = (db.prepare("SELECT COUNT(*) as cnt FROM feedback").get() as { cnt: number }).cnt;
  if (feedbackCount === 0) {
    const insertFeedback = db.prepare(`
      INSERT INTO feedback (id, user_id, name, role, rating, comment, date, created_at)
      VALUES (?, NULL, ?, ?, ?, ?, ?, ?)
    `);
    for (const f of seedFeedback) {
      insertFeedback.run(f.id, f.name, f.role, f.rating, f.comment, f.date, new Date().toISOString());
    }
  }

  // Seed demo & guest evaluator accounts idempotently
  const demoUserExists = db.prepare("SELECT uid FROM users WHERE uid = ?").get("demo-user-123");
  if (!demoUserExists) {
    db.prepare(`
      INSERT INTO users (uid, email, password_hash, display_name, role, score, reports_filed_count, theme, notifications_enabled, sms_alerts_enabled, language, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "demo-user-123",
      "demo.student@spear.edu",
      hashPassword("SPEAR@2026"),
      "Alex Mercer",
      "student",
      120,
      1,
      "dark",
      1,
      0,
      "en",
      new Date().toISOString()
    );
    db.prepare(
      "INSERT OR IGNORE INTO lesson_completions (user_id, lesson_id, completed_at) VALUES (?, ?, ?)"
    ).run("demo-user-123", "upi-scam", new Date().toISOString());
  }

  const guestUserExists = db.prepare("SELECT uid FROM users WHERE uid = ?").get("guest-judge-001");
  if (!guestUserExists) {
    db.prepare(`
      INSERT INTO users (uid, email, password_hash, display_name, role, score, reports_filed_count, theme, notifications_enabled, sms_alerts_enabled, language, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "guest-judge-001",
      "judge.evaluator@spear.edu",
      hashPassword("guest-evaluator-pass"),
      "Evaluator Guest",
      "student",
      120,
      1,
      "dark",
      1,
      0,
      "en",
      new Date().toISOString()
    );
    db.prepare(
      "INSERT OR IGNORE INTO lesson_completions (user_id, lesson_id, completed_at) VALUES (?, ?, ?)"
    ).run("guest-judge-001", "phishing-basics", new Date().toISOString());
  }
}

export function mapUserRow(row: any): UserProfile {
  const db = getDb();
  const completedRows = db
    .prepare("SELECT lesson_id FROM lesson_completions WHERE user_id = ? ORDER BY completed_at ASC")
    .all(row.uid) as { lesson_id: string }[];

  return {
    uid: row.uid,
    email: row.email,
    displayName: row.display_name,
    role: row.role,
    score: row.score,
    completedLessons: completedRows.map((r) => r.lesson_id),
    reportsFiledCount: row.reports_filed_count,
    createdAt: row.created_at,
    settings: {
      theme: row.theme,
      notificationsEnabled: Boolean(row.notifications_enabled),
      smsAlertsEnabled: Boolean(row.sms_alerts_enabled),
      language: row.language,
    },
  };
}

export function mapLessonRow(row: any): Lesson {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    difficulty: row.difficulty,
    summary: row.summary,
    content: row.content,
    videoUrl: row.video_url,
    preventionTactics: JSON.parse(row.prevention_tactics_json),
    quiz: JSON.parse(row.quiz_json),
    xpReward: row.xp_reward,
  };
}

export function mapIncidentRow(row: any): IncidentReport {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.type,
    location: row.location,
    lat: row.lat ?? undefined,
    lng: row.lng ?? undefined,
    date: row.date,
    status: row.status,
    governmentRefId: row.government_ref_id ?? undefined,
    severity: row.severity,
  };
}

export function mapContactRow(row: any): EmergencyContact {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    number: row.number,
    description: row.description,
    location: row.location,
    hours: row.hours,
  };
}

export function mapNewsRow(row: any): NewsAlert {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    type: row.type,
    date: row.date,
    source: row.source,
    severity: row.severity,
    url: row.url ?? undefined,
  };
}

export function mapFeedbackRow(row: any): FeedbackItem {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    rating: row.rating,
    comment: row.comment,
    date: row.date,
  };
}

export function mapAnalysisRow(row: any): ScamAnalysis {
  return {
    id: row.id,
    inputText: row.input_text,
    riskScore: row.risk_score,
    verdict: row.verdict,
    scamType: row.scam_type,
    confidence: row.confidence,
    dangerSigns: JSON.parse(row.danger_signs_json),
    tacticsUsed: JSON.parse(row.tactics_used_json),
    safetyRecommendations: JSON.parse(row.safety_recommendations_json),
    explanation: row.explanation,
    analyzedAt: row.analyzed_at,
    isAiFallback: Boolean(row.is_ai_fallback),
    isKeyMissing: Boolean(row.is_key_missing),
  };
}
