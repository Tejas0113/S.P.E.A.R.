import crypto from "crypto";
import { Router, Response } from "express";
import { getDb, mapIncidentRow } from "../db/database";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";

const router = Router();

const VALID_TYPES = new Set([
  "Financial Fraud",
  "Phishing & Identity",
  "Harassment",
  "Device Compromise",
]);
const VALID_SEVERITIES = new Set(["Low", "Medium", "High"]);

router.get("/", (req, res: Response) => {
  const { type, severity } = req.query;
  const db = getDb();

  const clauses: string[] = [];
  const params: any[] = [];

  if (typeof type === "string" && type !== "All") {
    clauses.push("type = ?");
    params.push(type);
  }
  if (typeof severity === "string" && severity !== "All") {
    clauses.push("severity = ?");
    params.push(severity);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM incidents ${where} ORDER BY date DESC, created_at DESC`)
    .all(...params);

  res.json(rows.map(mapIncidentRow));
});

router.post("/", requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { title, description, type, location, severity } = req.body || {};

  if (!title || !description || !type || !location) {
    return res.status(400).json({ error: "Missing required report fields (title, description, type, location)" });
  }

  const safeType = VALID_TYPES.has(type) ? type : "Financial Fraud";
  const safeSeverity = VALID_SEVERITIES.has(severity) ? severity : "Medium";
  const id = "inc_" + crypto.randomUUID().slice(0, 10);
  const date = new Date().toISOString().split("T")[0];
  const createdAt = new Date().toISOString();
  const lat = Number((10 + Math.random() * 20).toFixed(4));
  const lng = Number((70 + Math.random() * 18).toFixed(4));

  const db = getDb();
  db.prepare(`
    INSERT INTO incidents (id, user_id, title, description, type, location, lat, lng, date, status, government_ref_id, severity, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', NULL, ?, ?)
  `).run(
    id,
    req.user!.uid,
    String(title).trim(),
    String(description).trim(),
    safeType,
    String(location).trim(),
    lat,
    lng,
    date,
    safeSeverity,
    createdAt
  );

  db.prepare(
    "UPDATE users SET reports_filed_count = reports_filed_count + 1, score = score + 25 WHERE uid = ?"
  ).run(req.user!.uid);

  const inserted = db.prepare("SELECT * FROM incidents WHERE id = ?").get(id);
  return res.status(201).json(mapIncidentRow(inserted));
});

router.post("/:id/forward", requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const existing = db.prepare("SELECT * FROM incidents WHERE id = ?").get(req.params.id) as any;
  if (!existing) {
    return res.status(404).json({ error: "Report not found" });
  }

  const governmentRefId =
    existing.government_ref_id ||
    `NCRB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

  db.prepare("UPDATE incidents SET status = 'FORWARDED', government_ref_id = ? WHERE id = ?").run(
    governmentRefId,
    req.params.id
  );

  const updated = db.prepare("SELECT * FROM incidents WHERE id = ?").get(req.params.id);
  return res.json({
    success: true,
    status: "FORWARDED",
    governmentRefId,
    incident: mapIncidentRow(updated),
    message: "Incident successfully escalated to National Cyber Crime Reporting Desk.",
  });
});

router.get("/:id/fir", (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const row = db.prepare("SELECT * FROM incidents WHERE id = ?").get(req.params.id) as any;
  if (!row) {
    return res.status(404).json({ error: "Incident not found" });
  }

  const inc = mapIncidentRow(row);
  const complainant = req.user ? `${req.user.displayName} (${req.user.email})` : "S.P.E.A.R. Verified Reporter";
  const letter = [
    "TO,",
    "The Officer-in-Charge / Nodal Cyber Crime Officer,",
    "National Cyber Crime Reporting Portal (1930) / Local Cyber Police Cell",
    `Location: ${inc.location}`,
    "",
    `Date: ${inc.date}`,
    `Subject: Formal Cybercrime Incident Report / Preliminary FIR Request — ${inc.title}`,
    "",
    "Respected Sir/Madam,",
    "",
    `I, ${complainant}, wish to formally report a cybercrime incident categorized under "${inc.type}" (Severity: ${inc.severity}) occurring in/around ${inc.location}.`,
    "",
    "--- INCIDENT DETAILS ---",
    `Reference ID (S.P.E.A.R.): ${inc.id}`,
    `Portal Tracking ID: ${inc.governmentRefId || "Pending Federal Submission"}`,
    `Incident Status: ${inc.status}`,
    `Summary Description:`,
    inc.description,
    "",
    "--- REQUESTED ACTION ---",
    "1. Register this complaint for immediate investigation under applicable provisions of the IT Act / BNS.",
    "2. If financial fraud is involved, initiate Golden Hour transaction freeze / lien marking on beneficiary accounts.",
    "3. Acknowledge receipt and share official FIR / Acknowledgement tracking updates.",
    "",
    "Yours faithfully,",
    complainant,
    "Generated via S.P.E.A.R. Threat Registry (Systemic Prevention, Elite Awareness & Resilience)",
  ].join("\n");

  return res.json({
    incidentId: inc.id,
    governmentRefId: inc.governmentRefId || null,
    letter,
  });
});

export default router;
