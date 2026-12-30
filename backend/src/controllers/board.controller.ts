import type { Request, Response } from "express";
import * as boardService from "../services/board.service.js";
import { AppError } from "../types/index.js";
import {
  createBoardSchema,
  renameBoardSchema,
  uuidSchema,
} from "../validation/schemas.js";

function requireContext(req: Request) {
  if (!req.supabase || !req.userId) {
    throw new AppError(401, "Authentication required.");
  }
  return { supabase: req.supabase, userId: req.userId };
}

export async function getBoards(req: Request, res: Response): Promise<void> {
  const { supabase } = requireContext(req);
  const boards = await boardService.listBoards(supabase);
  res.status(200).json({ boards });
}

export async function getBoardById(req: Request, res: Response): Promise<void> {
  const { supabase } = requireContext(req);
  const boardId = uuidSchema.parse(req.params.id);
  const board = await boardService.getBoardWithDetails(supabase, boardId);
  res.status(200).json({ board });
}

export async function createBoard(req: Request, res: Response): Promise<void> {
  const { supabase, userId } = requireContext(req);
  const { title } = createBoardSchema.parse(req.body);
  const board = await boardService.createBoard(supabase, userId, title);
  res.status(201).json({ board });
}

export async function renameBoard(req: Request, res: Response): Promise<void> {
  const { supabase } = requireContext(req);
  const boardId = uuidSchema.parse(req.params.id);
  const { title } = renameBoardSchema.parse(req.body);
  const board = await boardService.renameBoard(supabase, boardId, title);
  res.status(200).json({ board });
}

export async function deleteBoard(req: Request, res: Response): Promise<void> {
  const { supabase } = requireContext(req);
  const boardId = uuidSchema.parse(req.params.id);
  await boardService.deleteBoard(supabase, boardId);
  res.status(200).json({ deleted: true });
}
