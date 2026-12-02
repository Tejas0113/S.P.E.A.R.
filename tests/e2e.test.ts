import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import net from "node:net";
import { spawn, ChildProcess } from "node:child_process";

async function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address() as net.AddressInfo;
      srv.close((err) => (err ? reject(err) : resolve(addr.port)));
    });
  });
}

async function waitForServer(url: string, timeoutMs = 10000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Server at ${url} did not become ready within ${timeoutMs}ms`);
}

function startProdServer(port: number, dbPath: string): ChildProcess {
  const proc = spawn("node", ["dist/server.cjs"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: String(port),
      DATABASE_PATH: dbPath,
      GEMINI_API_KEY: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  return proc;
}

async function stopProdServer(proc: ChildProcess): Promise<void> {
  if (proc.exitCode !== null) return;
  proc.kill("SIGTERM");
  await new Promise<void>((resolve) => {
    proc.once("exit", () => resolve());
    setTimeout(() => {
      if (proc.exitCode === null) proc.kill("SIGKILL");
      resolve();
    }, 2000);
  });
}

test("Production bundle (dist/server.cjs) serves React SPA and persists SQLite data across restarts", async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "spear-e2e-"));
  const dbPath = path.join(tempDir, "e2e.db");
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  let proc = startProdServer(port, dbPath);
  try {
    await waitForServer(baseUrl);

    // 1. Verify SPA HTML and static assets are served
    const htmlRes = await fetch(baseUrl);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes("S.P.E.A.R."));

    const scriptMatch = html.match(/src="(\/assets\/[^"]+\.js)"/);
    assert.ok(scriptMatch, "Expected bundled JS asset in index.html");
    const jsRes = await fetch(`${baseUrl}${scriptMatch[1]}`);
    assert.equal(jsRes.status, 200);

    // 2. Guest auth + cookie session
    const guestRes = await fetch(`${baseUrl}/api/auth/guest`, { method: "POST" });
    assert.equal(guestRes.status, 200);
    const setCookie = guestRes.headers.get("set-cookie");
    assert.ok(setCookie && setCookie.includes("spear_session="));
    const cookie = setCookie.split(";")[0];

    // 3. Submit scan & incident & settings update
    const scanRes = await fetch(`${baseUrl}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        text: "URGENT: Your bank account is blocked! Scan QR and share OTP at http://sbi-verify-kyc.net",
      }),
    });
    assert.equal(scanRes.status, 200);
    const scanData = await scanRes.json();
    assert.equal(scanData.verdict, "FRAUD");

    const incRes = await fetch(`${baseUrl}/api/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        title: "E2E Test Phishing SMS",
        description: "Test incident created during E2E verification.",
        type: "Phishing & Identity",
        location: "Bengaluru",
        severity: "Medium",
      }),
    });
    assert.equal(incRes.status, 201);

    await stopProdServer(proc);

    // 4. Restart production server against same SQLite DB and verify persistence
    const port2 = await getFreePort();
    const baseUrl2 = `http://127.0.0.1:${port2}`;
    proc = startProdServer(port2, dbPath);
    await waitForServer(baseUrl2);

    const analysesRes = await fetch(`${baseUrl2}/api/analyses`, { headers: { Cookie: cookie } });
    assert.equal(analysesRes.status, 200);
    const analyses = await analysesRes.json();
    assert.equal(analyses.length, 1);

    const incidentsRes = await fetch(`${baseUrl2}/api/incidents`);
    assert.equal(incidentsRes.status, 200);
    const incidents = await incidentsRes.json();
    assert.ok(incidents.some((i: any) => i.title === "E2E Test Phishing SMS"));
  } finally {
    await stopProdServer(proc);
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
