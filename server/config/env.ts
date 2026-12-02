import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load .env and .env.local if present
dotenv.config({ path: path.join(process.cwd(), ".env") });
dotenv.config({ path: path.join(process.cwd(), ".env.local"), override: true });

export const PORT = Number(process.env.PORT) || 3000;
export const NODE_ENV = process.env.NODE_ENV || "development";
export const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "spear.db");
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

export const isAiKeyConfigured = (): boolean => {
  return Boolean(GEMINI_API_KEY && GEMINI_API_KEY !== "MY_GEMINI_API_KEY" && GEMINI_API_KEY.trim().length > 10);
};

let aiClient: GoogleGenAI | null = null;

export const getGeminiClient = (): GoogleGenAI | null => {
  if (!isAiKeyConfigured()) {
    return null;
  }
  if (!aiClient) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "spear-ai-server",
          },
        },
      });
    } catch (error) {
      console.error("Failed to initialize Gemini GenAI client:", error);
      return null;
    }
  }
  return aiClient;
};
