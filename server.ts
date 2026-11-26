import express, { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { aiRouter } from "./backend/routes/aiRoutes.js";
import { pdfRouter } from "./backend/routes/pdfRoutes.js";
import { resolveGeminiApiKey } from "./backend/services/keyVault.js";

// Load environment variables with override enabled
dotenv.config({ override: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);
app.disable("x-powered-by");

// Production security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (isProduction) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});

// Simple sliding-window rate limiter for API routes (60 requests / minute per IP)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 60;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function apiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    res.setHeader("X-RateLimit-Limit", String(RATE_LIMIT_MAX));
    res.setHeader("X-RateLimit-Remaining", String(RATE_LIMIT_MAX - 1));
    next();
    return;
  }

  entry.count += 1;
  const remaining = Math.max(0, RATE_LIMIT_MAX - entry.count);
  res.setHeader("X-RateLimit-Limit", String(RATE_LIMIT_MAX));
  res.setHeader("X-RateLimit-Remaining", String(remaining));

  if (entry.count > RATE_LIMIT_MAX) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    res.setHeader("Retry-After", String(retryAfter));
    res.status(429).json({
      success: false,
      error: "Too many requests. Please wait a moment before trying again.",
      code: "RATE_LIMIT_EXCEEDED",
    });
    return;
  }

  next();
}

// Periodically prune expired rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) rateLimitStore.delete(ip);
  }
}, RATE_LIMIT_WINDOW_MS).unref();

// Increase body limit to 30mb for processing uploaded PDFs / long study materials
app.use(express.json({ limit: "30mb" }));
app.use(express.urlencoded({ extended: true, limit: "30mb" }));

// Health check endpoint for Render / load balancers
app.get("/health", (_req: Request, res: Response) => {
  let apiConfigured = false;
  try {
    apiConfigured = Boolean(resolveGeminiApiKey());
  } catch {
    apiConfigured = false;
  }
  res.status(200).json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
    environment: isProduction ? "production" : "development",
    apiConfigured,
  });
});

// Mount secure backend API routes with rate limiting
app.use("/api/ai", apiRateLimiter, aiRouter);
app.use("/api", apiRateLimiter, pdfRouter);

// Download standalone single HTML file bundle
app.get("/api/download-single-html", (_req, res) => {
  const singleHtmlPath = path.resolve(__dirname, "dist", "index.html");
  if (fs.existsSync(singleHtmlPath)) {
    res.setHeader("Content-Disposition", "attachment; filename=\"ai-study-assistant-single-file.html\"");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.sendFile(singleHtmlPath);
  }
  return res.status(404).json({
    success: false,
    error: "Single HTML file bundle is being compiled. Please try again in a few seconds.",
  });
});

// Return JSON 404 for unknown API routes
app.use("/api/*", (_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: "API endpoint not found.",
  });
});

// Startup verification of encrypted or environment GEMINI_API_KEY
try {
  const geminiKey = resolveGeminiApiKey();
  if (!geminiKey) {
    console.warn("\n========================================================");
    console.warn("⚠️  [DEVELOPER NOTICE] Gemini API key is not configured.");
    console.warn("👉 Add GEMINI_API_KEY (or encrypted GEMINI_API_KEY_ENC) to .env.");
    console.warn("========================================================\n");
  } else {
    const mode = process.env.GEMINI_API_KEY_ENC ? "AES-256-GCM encrypted vault" : "environment";
    console.log(`✅ Gemini API key loaded securely from ${mode}.`);
  }
} catch (err) {
  console.error("❌ Failed to decrypt Gemini API key:", err instanceof Error ? err.message : err);
}

async function startServer() {
  if (!isProduction) {
    // In development, mount Vite middleware
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    app.use(vite.middlewares);
  } else {
    // In production, serve the built dist directory
    const distPath = path.resolve(__dirname, "dist");
    if (!fs.existsSync(path.resolve(distPath, "index.html"))) {
      console.error("❌ Production build not found in dist/. Run `npm run build` first.");
      process.exit(1);
    }
    app.use(express.static(distPath, { maxAge: "1d", etag: true }));

    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 AI Study Assistant (${isProduction ? "production" : "development"}) running on http://localhost:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
