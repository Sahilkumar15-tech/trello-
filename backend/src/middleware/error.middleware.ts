import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../types/index.js";

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const message = err.issues[0]?.message ?? "Invalid request data.";
    res.status(400).json({ error: message });
    return;
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: unknown }).status === 400
  ) {
    res.status(400).json({ error: "Invalid JSON request body." });
    return;
  }

  console.error("Unhandled API error:", err);
  res.status(500).json({ error: "Internal server error." });
}
