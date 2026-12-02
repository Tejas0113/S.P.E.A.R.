import crypto from "crypto";
import { Type } from "@google/genai";
import { getGeminiClient, isAiKeyConfigured } from "../config/env";
import { ScamAnalysis } from "../../src/types";

const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash"];

const SYSTEM_INSTRUCTION =
  "You are S.P.E.A.R. (Systemic Prevention, Elite Awareness & Resilience), an award-winning security system built for students, seniors, and everyday citizens. Analyze the input, identify psychological manipulation tactics, danger signals, and clear defensive recommendations. Always output valid JSON strictly matching the requested schema.";

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    riskScore: { type: Type.INTEGER, description: "Risk rating from 0 (Safe) to 100 (Extremely Dangerous)" },
    verdict: { type: Type.STRING, description: "One-word assessment: SAFE, SUSPICIOUS, or FRAUD" },
    scamType: {
      type: Type.STRING,
      description: "Category of scam (e.g., Phishing Link, UPI PIN Trap, Lottery Scam, Job Offer Fraud, Bank Impersonation)",
    },
    confidence: { type: Type.INTEGER, description: "Confidence percentage (e.g., 95)" },
    dangerSigns: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3-4 specific warning flags found in the text",
    },
    tacticsUsed: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of psychological triggers used (e.g., False Urgency, Fear, Greed, Authority Impersonation)",
    },
    safetyRecommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-4 actionable instructions for the user (e.g., Do not enter PIN, block this number)",
    },
    explanation: {
      type: Type.STRING,
      description: "An easy-to-understand explanation of how this scam operates and why it was flagged.",
    },
  },
  required: [
    "riskScore",
    "verdict",
    "scamType",
    "confidence",
    "dangerSigns",
    "tacticsUsed",
    "safetyRecommendations",
    "explanation",
  ],
};

function normalizeVerdict(verdict: string, score: number): "SAFE" | "SUSPICIOUS" | "FRAUD" {
  const upper = String(verdict || "").toUpperCase();
  if (upper === "SAFE" || upper === "SUSPICIOUS" || upper === "FRAUD") {
    return upper;
  }
  if (score >= 70) return "FRAUD";
  if (score >= 35) return "SUSPICIOUS";
  return "SAFE";
}

export function runHeuristicAnalysis(text: string, isKeyMissing: boolean): ScamAnalysis {
  const lowerText = text.toLowerCase();
  let score = 10;
  let scamType = "Safe / General Communication";
  const dangerSigns: string[] = [];
  const tactics: string[] = [];
  const recommendations: string[] = [
    "Never share OTPs, UPI PINs, passwords, or CVV numbers over calls, SMS, or links.",
    "Verify unexpected notices directly through the official app or bookmarked website.",
  ];
  const explanationParts: string[] = [];

  // 1. Suspicious links / URLs
  if (
    /https?:\/\//i.test(lowerText) ||
    /(bit\.ly|tinyurl|rzp\.io|\.net\/|\.info\/|\.xyz\b|t\.co\/)/i.test(lowerText)
  ) {
    score += 25;
    scamType = "Phishing Link Warning";
    dangerSigns.push("Contains an external or shortened web link pointing to an unverified domain.");
    recommendations.push("Do not click unsolicited links; inspect the exact domain name carefully.");
    explanationParts.push("includes an unverified external link");
  }

  // 2. Credential / OTP / PIN requests
  if (/\b(otp|pin|cvv|aadhaar|pan card|password|bank account|ifsc)\b/i.test(lowerText)) {
    score += 30;
    scamType = "Credential & OTP Harvesting";
    tactics.push("Credential Phishing (soliciting secret verification codes or banking details)");
    dangerSigns.push("Explicitly asks for sensitive banking details, OTPs, or secret PINs.");
    recommendations.push("Legitimate banks and institutions never ask for your OTP or PIN.");
    explanationParts.push("requests sensitive credentials or OTP/PIN");
  }

  // 3. Urgency & pressure tactics
  if (/(block|suspend|disconnect|cancel|expire|terminate|urgent|within\s*\d+|immediately|24 hours|last chance|lock me up|arrest)/i.test(lowerText)) {
    score += 25;
    tactics.push("False Urgency & Fear (pressuring immediate action without verification)");
    dangerSigns.push("Creates artificial panic by threatening account suspension, legal trouble, or deadline loss.");
    explanationParts.push("uses high-pressure urgency to bypass critical thinking");
  }

  // 4. UPI / QR / Refund / Lottery traps
  if (/(upi|gpay|paytm|phonepe|scan qr|qr code|scratch card|cashback|refund|lottery|won|prize|₹|rs\.?\s*\d+|\$\d+)/i.test(lowerText)) {
    score += 25;
    if (scamType === "Safe / General Communication" || scamType === "Phishing Link Warning") {
      scamType = "UPI / Financial Lure Scam";
    }
    tactics.push("Financial Greed or Payment Confusion (fake rewards, refunds, or emergency transfers)");
    dangerSigns.push("Involves money transfers, cashback rewards, QR scanning, or fee payments.");
    recommendations.push("Remember: You NEVER need to scan a QR code or enter your UPI PIN to receive money.");
    explanationParts.push("triggers financial greed or payment confusion");
  }

  // 5. Authority / Brand impersonation & Remote Access
  if (/(kyc|bank|netflix|amazon|dhl|fedex|customs|police|rbi|income tax|anydesk|teamviewer|ultraviewer|hr|job offer|selected)/i.test(lowerText)) {
    score += 15;
    tactics.push("Authority or Brand Impersonation (mimicking banks, couriers, police, or employers)");
    dangerSigns.push("Claims authority from a known brand, courier, employer, or law enforcement agency.");
    explanationParts.push("impersonates a trusted organization or authority");
  }

  score = Math.min(Math.max(score, 0), 100);
  const verdict = normalizeVerdict("", score);

  const explanation =
    explanationParts.length > 0
      ? `Flagged as ${verdict}: this message ${explanationParts.join(", ")}. Always verify independently via official channels before taking action.`
      : "No strong phishing, credential-theft, or payment-trap signatures were detected. Still, confirm unknown senders before sharing personal details.";

  return {
    id: "an_" + crypto.randomUUID().slice(0, 12),
    inputText: text,
    riskScore: score,
    verdict,
    scamType,
    confidence: score >= 35 ? 88 : 92,
    dangerSigns: dangerSigns.length > 0 ? dangerSigns : ["No overt scam indicators found in text payload."],
    tacticsUsed: tactics.length > 0 ? tactics : ["Routine informational communication."],
    safetyRecommendations: recommendations,
    explanation,
    analyzedAt: new Date().toISOString(),
    isAiFallback: true,
    isKeyMissing,
  };
}

export async function analyzeSuspiciousText(text: string): Promise<ScamAnalysis> {
  const ai = getGeminiClient();

  if (ai) {
    const prompt = `You are a cybersecurity scanner. Analyze the following suspicious message, link, email, or QR code destination. Carefully inspect for psychological coercion, urgency, request for private keys/credentials/UPI PINs, or spoofed URLs. Be factual, helpful, and write clear explanations.

Suspicious Text to Analyze:
"""
${text}
"""`;

    let lastError: any = null;

    for (const modelName of GEMINI_MODELS) {
      const maxAttempts = 2;
      let backoffDelay = 750;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              responseMimeType: "application/json",
              responseSchema: RESPONSE_SCHEMA,
            },
          });

          const responseText = response.text;
          if (responseText) {
            const parsed = JSON.parse(responseText.trim());
            const riskScore = Math.min(Math.max(Number(parsed.riskScore) || 0, 0), 100);
            return {
              id: "an_" + crypto.randomUUID().slice(0, 12),
              inputText: text,
              riskScore,
              verdict: normalizeVerdict(parsed.verdict, riskScore),
              scamType: parsed.scamType || "Security Evaluation",
              confidence: Math.min(Math.max(Number(parsed.confidence) || 90, 0), 100),
              dangerSigns: Array.isArray(parsed.dangerSigns) ? parsed.dangerSigns : [],
              tacticsUsed: Array.isArray(parsed.tacticsUsed) ? parsed.tacticsUsed : [],
              safetyRecommendations: Array.isArray(parsed.safetyRecommendations) ? parsed.safetyRecommendations : [],
              explanation: parsed.explanation || "Analyzed by S.P.E.A.R. Gemini AI Engine.",
              analyzedAt: new Date().toISOString(),
              isAiFallback: false,
              isKeyMissing: false,
            };
          }
        } catch (err: any) {
          lastError = err;
          console.warn(`Gemini attempt ${attempt}/${maxAttempts} failed (${modelName}):`, err?.message || err);
          if (attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, backoffDelay));
            backoffDelay *= 2;
          }
        }
      }
    }
    console.error("All Gemini models failed; falling back to heuristic engine:", lastError?.message || lastError);
    return runHeuristicAnalysis(text, false);
  }

  return runHeuristicAnalysis(text, !isAiKeyConfigured());
}
