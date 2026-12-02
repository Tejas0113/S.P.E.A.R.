import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { initDatabase, closeDatabase } from "../server/db/database";
import { createApp } from "../server/app";

interface HttpTestClient {
  baseUrl: string;
  cookie: string;
  request: (
    method: string,
    urlPath: string,
    body?: any
  ) => Promise<{ status: number; data: any; headers: http.IncomingHttpHeaders }>;
  close: () => Promise<void>;
}

async function startTestServer(dbPath: string): Promise<HttpTestClient> {
  initDatabase(dbPath);
  const app = createApp();
  const server = await new Promise<http.Server>((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const client: HttpTestClient = {
    baseUrl,
    cookie: "",
    async request(method: string, urlPath: string, body?: any) {
      const headers: Record<string, string> = {};
      if (body !== undefined) {
        headers["Content-Type"] = "application/json";
      }
      if (client.cookie) {
        headers["Cookie"] = client.cookie;
      }

      const res = await fetch(`${baseUrl}${urlPath}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });

      const setCookie = res.headers.get("set-cookie");
      if (setCookie) {
        const pair = setCookie.split(";")[0];
        if (pair.startsWith("spear_session=")) {
          const val = pair.split("=")[1];
          client.cookie = val ? pair : "";
        }
      }

      const text = await res.text();
      let data: any = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
      return {
        status: res.status,
        data,
        headers: Object.fromEntries(res.headers.entries()) as any,
      };
    },
    async close() {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      closeDatabase();
    },
  };

  return client;
}

test("SQLite backend full CRUD, auth, quiz XP, incidents, and persistence across restarts", async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "spear-test-"));
  const dbPath = path.join(tempDir, "test.db");

  let client = await startTestServer(dbPath);

  try {
    // 1. Health & seed checks
    const health = await client.request("GET", "/api/health");
    assert.equal(health.status, 200);
    assert.equal(health.data.database, "sqlite-connected");
    assert.equal(health.data.stats.lessons, 6);
    assert.equal(health.data.stats.incidents, 3);

    // 2. Unauthenticated check
    const meUnauth = await client.request("GET", "/api/auth/me");
    assert.equal(meUnauth.status, 200);
    assert.equal(meUnauth.data, null);

    // Protected route must reject unauthenticated requests
    const unauthSettings = await client.request("PUT", "/api/settings", { displayName: "Hacker" });
    assert.equal(unauthSettings.status, 401);

    // 3. Signup & duplicate check
    const signup = await client.request("POST", "/api/auth/signup", {
      email: "priya@campus.edu",
      password: "Password123!",
      displayName: "Priya Sharma",
      role: "student",
    });
    assert.equal(signup.status, 201);
    assert.equal(signup.data.email, "priya@campus.edu");
    assert.equal(signup.data.score, 0);

    const dupSignup = await client.request("POST", "/api/auth/signup", {
      email: "priya@campus.edu",
      password: "Password123!",
      displayName: "Priya Duplicate",
    });
    assert.equal(dupSignup.status, 409);

    // 4. Logout and Signin password verification
    await client.request("POST", "/api/auth/logout");
    const afterLogout = await client.request("GET", "/api/auth/me");
    assert.equal(afterLogout.data, null);

    const badLogin = await client.request("POST", "/api/auth/signin", {
      email: "priya@campus.edu",
      password: "WrongPassword",
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await client.request("POST", "/api/auth/signin", {
      email: "priya@campus.edu",
      password: "Password123!",
    });
    assert.equal(goodLogin.status, 200);
    assert.equal(goodLogin.data.displayName, "Priya Sharma");

    // 5. Quiz submission awards XP once
    const wrongQuiz = await client.request("POST", "/api/lessons/upi-scam/quiz", {
      selectedAnswerIndex: 0,
    });
    assert.equal(wrongQuiz.status, 200);
    assert.equal(wrongQuiz.data.isCorrect, false);
    assert.equal(wrongQuiz.data.userScore, 0);

    const rightQuiz = await client.request("POST", "/api/lessons/upi-scam/quiz", {
      selectedAnswerIndex: 1,
    });
    assert.equal(rightQuiz.status, 200);
    assert.equal(rightQuiz.data.isCorrect, true);
    assert.equal(rightQuiz.data.userScore, 50);
    assert.deepEqual(rightQuiz.data.completedLessons, ["upi-scam"]);

    // Repeat quiz should NOT double-award XP
    const repeatQuiz = await client.request("POST", "/api/lessons/upi-scam/quiz", {
      selectedAnswerIndex: 1,
    });
    assert.equal(repeatQuiz.data.userScore, 50);

    // 6. Incidents creation, forwarding, FIR letter
    const newIncident = await client.request("POST", "/api/incidents", {
      title: "Fake Internship Registration Fee",
      description: "Received WhatsApp message demanding Rs. 999 for laptop security deposit.",
      type: "Financial Fraud",
      location: "Pune, Maharashtra",
      severity: "High",
    });
    assert.equal(newIncident.status, 201);
    assert.equal(newIncident.data.status, "PENDING");
    const incId = newIncident.data.id;

    const forwardRes = await client.request("POST", `/api/incidents/${incId}/forward`);
    assert.equal(forwardRes.status, 200);
    assert.equal(forwardRes.data.status, "FORWARDED");
    assert.match(forwardRes.data.governmentRefId, /^NCRB-\d{4}-\d{5}$/);

    const firRes = await client.request("GET", `/api/incidents/${incId}/fir`);
    assert.equal(firRes.status, 200);
    assert.ok(firRes.data.letter.includes("Fake Internship Registration Fee"));
    assert.ok(firRes.data.letter.includes(forwardRes.data.governmentRefId));

    // 7. Scam Analyzer + persisted history
    const badScan = await client.request("POST", "/api/analyze", { text: "   " });
    assert.equal(badScan.status, 400);

    const scamScan = await client.request("POST", "/api/analyze", {
      text: "URGENT! Your bank KYC is suspended. Click http://kyc-sbi-verify.net and enter your OTP and UPI PIN immediately!",
    });
    assert.equal(scamScan.status, 200);
    assert.equal(scamScan.data.verdict, "FRAUD");
    assert.ok(scamScan.data.riskScore >= 70);

    const safeScan = await client.request("POST", "/api/analyze", {
      text: "Reminder: Cybersecurity club meeting tomorrow at 4 PM in Auditorium B.",
    });
    assert.equal(safeScan.status, 200);
    assert.equal(safeScan.data.verdict, "SAFE");

    const historyRes = await client.request("GET", "/api/analyses");
    assert.equal(historyRes.status, 200);
    assert.equal(historyRes.data.length, 2);

    // 8. Feedback & Settings persistence
    const feedRes = await client.request("POST", "/api/feedback", {
      rating: 5,
      comment: "Real SQLite backend works great!",
    });
    assert.equal(feedRes.status, 201);

    const settingsRes = await client.request("PUT", "/api/settings", {
      displayName: "Priya S.",
      role: "parent",
      theme: "light",
      notificationsEnabled: false,
      smsAlertsEnabled: true,
      language: "hi",
    });
    assert.equal(settingsRes.status, 200);
    assert.equal(settingsRes.data.displayName, "Priya S.");
    assert.equal(settingsRes.data.settings.theme, "light");
    assert.equal(settingsRes.data.settings.smsAlertsEnabled, true);
    assert.equal(settingsRes.data.settings.language, "hi");

    // 9. Restart server with SAME SQLite file and verify all state persisted!
    const savedCookie = client.cookie;
    await client.close();
    client = await startTestServer(dbPath);
    client.cookie = savedCookie;

    const meAfterRestart = await client.request("GET", "/api/auth/me");
    assert.equal(meAfterRestart.status, 200);
    assert.equal(meAfterRestart.data.displayName, "Priya S.");
    assert.equal(meAfterRestart.data.score, 75); // 50 XP quiz + 25 XP incident
    assert.equal(meAfterRestart.data.reportsFiledCount, 1);
    assert.equal(meAfterRestart.data.settings.theme, "light");

    const incidentsAfterRestart = await client.request("GET", "/api/incidents");
    assert.equal(incidentsAfterRestart.data.length, 4);

    const analysesAfterRestart = await client.request("GET", "/api/analyses");
    assert.equal(analysesAfterRestart.data.length, 2);

    // 10. Guest login endpoint works cleanly
    const guestRes = await client.request("POST", "/api/auth/guest");
    assert.equal(guestRes.status, 200);
    assert.equal(guestRes.data.email, "judge.evaluator@spear.edu");
  } finally {
    await client.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
