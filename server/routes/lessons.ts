import { Router, Response } from "express";
import { getDb, mapLessonRow, mapUserRow } from "../db/database";
import { AuthenticatedRequest } from "../middleware/auth";

const router = Router();

router.get("/", (_req, res: Response) => {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM lessons").all();
  res.json(rows.map(mapLessonRow));
});

router.get("/:id", (req, res: Response) => {
  const db = getDb();
  const row = db.prepare("SELECT * FROM lessons WHERE id = ?").get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: "Lesson not found" });
  }
  res.json(mapLessonRow(row));
});

router.post("/:id/quiz", (req: AuthenticatedRequest, res: Response) => {
  const { selectedAnswerIndex } = req.body || {};
  if (typeof selectedAnswerIndex !== "number") {
    return res.status(400).json({ error: "selectedAnswerIndex must be a number" });
  }

  const db = getDb();
  const row = db.prepare("SELECT * FROM lessons WHERE id = ?").get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: "Lesson not found" });
  }

  const lesson = mapLessonRow(row);
  const question = lesson.quiz[0];
  const isCorrect = question.correctAnswerIndex === selectedAnswerIndex;

  let updatedUser = req.user ?? null;

  if (isCorrect && req.user) {
    const existing = db
      .prepare("SELECT 1 FROM lesson_completions WHERE user_id = ? AND lesson_id = ?")
      .get(req.user.uid, lesson.id);

    if (!existing) {
      db.prepare(
        "INSERT INTO lesson_completions (user_id, lesson_id, completed_at) VALUES (?, ?, ?)"
      ).run(req.user.uid, lesson.id, new Date().toISOString());

      db.prepare("UPDATE users SET score = score + ? WHERE uid = ?").run(
        lesson.xpReward,
        req.user.uid
      );
    }

    const refreshedRow = db.prepare("SELECT * FROM users WHERE uid = ?").get(req.user.uid);
    if (refreshedRow) {
      updatedUser = mapUserRow(refreshedRow);
    }
  }

  return res.json({
    isCorrect,
    correctAnswerIndex: question.correctAnswerIndex,
    explanation: question.explanation,
    userScore: updatedUser ? updatedUser.score : 0,
    completedLessons: updatedUser ? updatedUser.completedLessons : [],
  });
});

export default router;
