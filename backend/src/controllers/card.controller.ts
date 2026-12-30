import type { Request, Response } from "express";
import * as cardService from "../services/card.service.js";
import { AppError } from "../types/index.js";
import {
  createCardSchema,
  moveCardSchema,
  uuidSchema,
} from "../validation/schemas.js";

function requireSupabase(req: Request) {
  if (!req.supabase) {
    throw new AppError(401, "Authentication required.");
  }
  return req.supabase;
}

export async function createCard(req: Request, res: Response): Promise<void> {
  const supabase = requireSupabase(req);
  const boardId = uuidSchema.parse(req.params.id);
  const { list_id, title, description } = createCardSchema.parse(req.body);

  const card = await cardService.createCard(
    supabase,
    boardId,
    list_id,
    title,
    description,
  );
  res.status(201).json({ card });
}

export async function moveCard(req: Request, res: Response): Promise<void> {
  const supabase = requireSupabase(req);
  const cardId = uuidSchema.parse(req.params.id);
  const { list_id, target_index } = moveCardSchema.parse(req.body);

  const result = await cardService.moveCard(
    supabase,
    cardId,
    list_id,
    target_index,
  );
  res.status(200).json(result);
}
