import { z } from "zod";

export const uuidSchema = z.string().uuid("Invalid identifier.");

export const boardTitleSchema = z
  .string()
  .trim()
  .min(1, "Board title is required.")
  .max(100, "Board title must be 100 characters or fewer.");

export const createBoardSchema = z.object({
  title: boardTitleSchema,
});

export const renameBoardSchema = z.object({
  title: boardTitleSchema,
});

export const createCardSchema = z.object({
  list_id: uuidSchema,
  title: z
    .string()
    .trim()
    .min(1, "Card title is required.")
    .max(160, "Card title must be 160 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2,000 characters or fewer.")
    .nullish()
    .transform((value) => (value && value.length > 0 ? value : null)),
});

export const moveCardSchema = z.object({
  list_id: uuidSchema,
  target_index: z
    .number()
    .int("Target index must be an integer.")
    .min(0, "Target index must be zero or greater."),
});
