import express from "express";
import { attachUser } from "./middleware/auth";
import authRoutes from "./routes/auth";
import lessonsRoutes from "./routes/lessons";
import incidentsRoutes from "./routes/incidents";
import analyzeRoutes from "./routes/analyze";
import communityRoutes from "./routes/community";

export function createApp() {
  const app = express();

  app.use(express.json({ limit: "1mb" }));
  app.use(attachUser);

  app.use("/api/auth", authRoutes);
  app.use("/api/lessons", lessonsRoutes);
  app.use("/api/incidents", incidentsRoutes);
  app.use("/api", analyzeRoutes);
  app.use("/api", communityRoutes);

  return app;
}
