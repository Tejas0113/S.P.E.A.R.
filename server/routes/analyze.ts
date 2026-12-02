import { Router, Response } from "express";
import { getDb, mapAnalysisRow } from "../db/database";
import { AuthenticatedRequest } from "../middleware/auth";
import { analyzeSuspiciousText } from "../services/analyzer";

const router = Router();

router.get("/analyses", (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const limit = Math.min(Number(req.query.limit) || 10, 50);

  const rows = req.user
    ? db
        .prepare(
          "SELECT * FROM scam_analyses WHERE user_id = ? OR user_id IS NULL ORDER BY analyzed_at DESC LIMIT ?"
        )
        .all(req.user.uid, limit)
    : db
        .prepare("SELECT * FROM scam_analyses ORDER BY analyzed_at DESC LIMIT ?")
        .all(limit);

  res.json(rows.map(mapAnalysisRow));
});

router.post("/analyze", async (req: AuthenticatedRequest, res: Response) => {
  const { text } = req.body || {};
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return res.status(400).json({ error: "No suspicious message provided for analysis." });
  }

  const trimmedText = text.trim();
  const analysis = await analyzeSuspiciousText(trimmedText);

  const db = getDb();
  db.prepare(`
    INSERT INTO scam_analyses (
      id, user_id, input_text, risk_score, verdict, scam_type, confidence,
      danger_signs_json, tactics_used_json, safety_recommendations_json,
      explanation, is_ai_fallback, is_key_missing, analyzed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    analysis.id,
    req.user ? req.user.uid : null,
    analysis.inputText,
    analysis.riskScore,
    analysis.verdict,
    analysis.scamType,
    analysis.confidence,
    JSON.stringify(analysis.dangerSigns),
    JSON.stringify(analysis.tacticsUsed),
    JSON.stringify(analysis.safetyRecommendations),
    analysis.explanation,
    analysis.isAiFallback ? 1 : 0,
    analysis.isKeyMissing ? 1 : 0,
    analysis.analyzedAt
  );

  return res.json(analysis);
});

export default router;
