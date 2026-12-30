import type { NextFunction, Request, Response } from "express";
import {
  createAuthenticatedClient,
  createAuthVerificationClient,
} from "../config/supabase.js";
import { AppError } from "../types/index.js";

function extractBearerToken(authorizationHeader?: string): string | null {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token || token.trim().length === 0) {
    return null;
  }

  return token.trim();
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    next(new AppError(401, "Authentication required."));
    return;
  }

  const verifier = createAuthVerificationClient();
  const { data, error } = await verifier.auth.getUser(token);

  if (error || !data.user) {
    next(new AppError(401, "Invalid or expired authentication token."));
    return;
  }

  req.userId = data.user.id;
  req.supabase = createAuthenticatedClient(token);
  next();
}
