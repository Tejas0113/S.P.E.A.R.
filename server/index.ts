import express from "express";
import path from "path";
import { PORT, NODE_ENV, DB_PATH, isAiKeyConfigured } from "./config/env";
import { initDatabase } from "./db/database";
import { createApp } from "./app";

async function startServer() {
  initDatabase(DB_PATH);
  console.log(`SQLite database initialized at ${DB_PATH}`);

  if (isAiKeyConfigured()) {
    console.log("Gemini GenAI API key detected. Live AI analysis enabled.");
  } else {
    console.log("No valid GEMINI_API_KEY configured. Rule-based heuristic security scanner active.");
  }

  const app = createApp();

  if (NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite development middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Mounted static production assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`S.P.E.A.R. Full-Stack Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal startup error:", err);
  process.exit(1);
});
