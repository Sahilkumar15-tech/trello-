import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { requireAuth } from "./middleware/auth.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import boardRoutes from "./routes/board.routes.js";
import cardRoutes from "./routes/card.routes.js";
import { AppError } from "./types/index.js";

const app = express();

app.use(
  cors((req, callback) => {
    const origin = req.headers.origin;
    const baseOptions = {
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    };

    // Allow non-browser requests (health checks, curl).
    if (!origin) {
      callback(null, { ...baseOptions, origin: true });
      return;
    }

    const normalizedOrigin = origin.replace(/\/+$/, "");

    // Allow the explicitly configured FRONTEND_URL origin.
    if (env.FRONTEND_URL && normalizedOrigin === env.FRONTEND_URL) {
      callback(null, { ...baseOptions, origin: true });
      return;
    }

    // Allow same-origin requests when frontend and backend share one Vercel domain.
    const forwardedHost = req.headers["x-forwarded-host"];
    const host =
      typeof forwardedHost === "string"
        ? forwardedHost.split(",")[0].trim()
        : req.headers.host;

    if (host) {
      try {
        if (new URL(normalizedOrigin).host === host) {
          callback(null, { ...baseOptions, origin: true });
          return;
        }
      } catch {
        // Fall through to reject malformed origins.
      }
    }

    callback(new AppError(403, "Origin not allowed by CORS."));
  }),
);

app.use(express.json({ limit: "1mb" }));

// Public health check endpoint
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "taskboard-backend" });
});

// Protected resource routes
app.use("/api/boards", requireAuth, boardRoutes);
app.use("/api/cards", requireAuth, cardRoutes);

// 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Global error handler
app.use(errorMiddleware);

// Start standalone HTTP server for local development; Vercel invokes the exported app directly.
if (!process.env.VERCEL) {
  app.listen(env.PORT, () => {
    console.log(`TaskBoard API listening on http://localhost:${env.PORT}`);
  });
}

export default app;
