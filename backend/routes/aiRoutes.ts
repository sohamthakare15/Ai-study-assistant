import { Router, Request, Response } from "express";
import { resolveGeminiApiKey } from "../services/keyVault.js";
import {
  generateSummary,
  explainTopic,
  extractKeyPoints,
  extractTerms,
  generateQuestions,
  generateFlashcards,
  generateRevisionSheet,
  generateChecklist,
} from "../services/geminiService.js";

export const aiRouter = Router();

// Helper to sanitize incoming study material
function validateText(req: Request, res: Response): string | null {
  const text = req.body.text || req.body.material;
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    res.status(400).json({
      success: false,
      error: "Study material is required. Please paste text or upload a document.",
    });
    return null;
  }

  const trimmed = text.trim();
  if (trimmed.length < 20) {
    res.status(400).json({
      success: false,
      error: "Study material is too short. Please provide at least a couple of sentences.",
    });
    return null;
  }

  return trimmed;
}

// Centralized error responder that protects credentials & stack traces
function handleAiError(err: unknown, res: Response): void {
  const message = err instanceof Error ? err.message : String(err);

  // Check if API key is unconfigured, placeholder, or rejected as invalid by Google
  if (
    message.includes("GEMINI_KEY_NOT_CONFIGURED") ||
    message.includes("ENCRYPTION_KEY_MISSING") ||
    message.includes("GEMINI_KEY_DECRYPTION_FAILED") ||
    message.includes("API_KEY_INVALID") ||
    message.includes("API key not valid") ||
    message.includes("API_KEY_SERVICE_BLOCKED")
  ) {
    console.warn("⚠️ [Backend Notice] Gemini API key is missing, encrypted without key, or invalid.");
    res.status(401).json({
      success: false,
      error:
        "Gemini API key is not configured or invalid. Please verify your encrypted key or GEMINI_API_KEY.",
      code: "API_KEY_INVALID",
    });
    return;
  }

  if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED") || message.includes("quota")) {
    console.warn("⚠️ [AI Notice] Gemini API quota/rate limit reached:", message.slice(0, 140));
    res.status(429).json({
      success: false,
      error: "Gemini API rate limit or quota reached. Please wait a moment and try again.",
      code: "RATE_LIMIT_EXCEEDED",
    });
    return;
  }

  // Safe student message for rate limits or other transient issues without leaking traces
  console.warn("⚠️ [AI Notice] Service call issue:", message.slice(0, 140));
  res.status(500).json({
    success: false,
    error: "AI service is temporarily unavailable. Please try again in a few moments.",
    code: "AI_SERVICE_ERROR",
  });
}

// ----------------------------------------------------
// Health & Config Status Check
// ----------------------------------------------------
aiRouter.get("/status", (_req: Request, res: Response) => {
  let isConfigured = false;
  try {
    isConfigured = Boolean(resolveGeminiApiKey());
  } catch {
    isConfigured = false;
  }

  res.json({
    success: true,
    service: "AI Study Assistant Backend",
    isConfigured,
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
  });
});

// ----------------------------------------------------
// 1. SUMMARIZE
// ----------------------------------------------------
aiRouter.post("/summarize", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  const length = (req.body.length || "medium") as "short" | "medium" | "detailed";

  try {
    const result = await generateSummary(text, length);
    res.json({ success: true, data: result });
  } catch (err) {
    handleAiError(err, res);
  }
});

// ----------------------------------------------------
// 2. EXPLAIN TOPIC
// ----------------------------------------------------
aiRouter.post("/explain", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  const specificTopic = req.body.topic ? String(req.body.topic).trim() : undefined;

  try {
    const result = await explainTopic(text, specificTopic);
    res.json({ success: true, data: result });
  } catch (err) {
    handleAiError(err, res);
  }
});

// ----------------------------------------------------
// 3. KEY POINTS
// ----------------------------------------------------
aiRouter.post("/key-points", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  try {
    const result = await extractKeyPoints(text);
    res.json({ success: true, data: result });
  } catch (err) {
    handleAiError(err, res);
  }
});

// ----------------------------------------------------
// 4. IMPORTANT TERMS
// ----------------------------------------------------
aiRouter.post("/terms", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  try {
    const result = await extractTerms(text);
    res.json({ success: true, data: result });
  } catch (err) {
    handleAiError(err, res);
  }
});

// ----------------------------------------------------
// 5 & 6. QUESTIONS (MCQ & Short Answer)
// ----------------------------------------------------
aiRouter.post("/questions", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  const difficulty = (req.body.difficulty || "Medium") as "Easy" | "Medium" | "Hard";
  const count = typeof req.body.count === "number" ? Math.min(Math.max(req.body.count, 3), 10) : 5;

  try {
    const result = await generateQuestions(text, difficulty, count);
    res.json({ success: true, data: result });
  } catch (err) {
    handleAiError(err, res);
  }
});

// ----------------------------------------------------
// 7. FLASHCARDS
// ----------------------------------------------------
aiRouter.post("/flashcards", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  const count = typeof req.body.count === "number" ? Math.min(Math.max(req.body.count, 4), 15) : 8;

  try {
    const result = await generateFlashcards(text, count);
    res.json({ success: true, data: result });
  } catch (err) {
    handleAiError(err, res);
  }
});

// ----------------------------------------------------
// 8. QUICK REVISION SHEET
// ----------------------------------------------------
aiRouter.post("/revision", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  try {
    const result = await generateRevisionSheet(text);
    res.json({ success: true, data: result });
  } catch (err) {
    handleAiError(err, res);
  }
});

// ----------------------------------------------------
// 9. STUDY CHECKLIST
// ----------------------------------------------------
aiRouter.post("/checklist", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  try {
    const result = await generateChecklist(text);
    res.json({ success: true, data: result });
  } catch (err) {
    handleAiError(err, res);
  }
});

// ----------------------------------------------------
// COMPLETE STUDY PACKET (Generate All Core Sections)
// ----------------------------------------------------
aiRouter.post("/generate-all", async (req: Request, res: Response): Promise<void> => {
  const text = validateText(req, res);
  if (!text) return;

  try {
    // Run in parallel for high efficiency
    const [summary, keyPoints, terms, questions, flashcards, revisionSheet, checklist] =
      await Promise.all([
        generateSummary(text, "medium"),
        extractKeyPoints(text),
        extractTerms(text),
        generateQuestions(text, "Medium", 5),
        generateFlashcards(text, 6),
        generateRevisionSheet(text),
        generateChecklist(text),
      ]);

    res.json({
      success: true,
      data: {
        summary,
        keyPoints,
        terms,
        questions,
        flashcards,
        revisionSheet,
        checklist,
      },
    });
  } catch (err) {
    handleAiError(err, res);
  }
});
