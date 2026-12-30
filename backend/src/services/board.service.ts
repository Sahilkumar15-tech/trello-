import {
  AppError,
  type Board,
  type BoardWithDetails,
  type TypedSupabaseClient,
} from "../types/index.js";

export async function listBoards(
  supabase: TypedSupabaseClient,
): Promise<Board[]> {
  const { data, error } = await supabase
    .from("boards")
    .select("id, user_id, title, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new AppError(500, "Failed to load boards.");
  }

  return data ?? [];
}

export async function getBoardWithDetails(
  supabase: TypedSupabaseClient,
  boardId: string,
): Promise<BoardWithDetails> {
  const { data: board, error: boardError } = await supabase
    .from("boards")
    .select("id, user_id, title, created_at")
    .eq("id", boardId)
    .maybeSingle();

  if (boardError) {
    throw new AppError(500, "Failed to load board.");
  }

  if (!board) {
    throw new AppError(404, "Board not found.");
  }

  const [listsResult, cardsResult] = await Promise.all([
    supabase
      .from("lists")
      .select("id, board_id, title, position")
      .eq("board_id", boardId)
      .order("position", { ascending: true }),
    supabase
      .from("cards")
      .select("id, board_id, list_id, title, description, position, created_at")
      .eq("board_id", boardId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (listsResult.error || cardsResult.error) {
    throw new AppError(500, "Failed to load board details.");
  }

  return {
    ...board,
    lists: listsResult.data ?? [],
    cards: cardsResult.data ?? [],
  };
}

export async function createBoard(
  supabase: TypedSupabaseClient,
  userId: string,
  title: string,
): Promise<Board> {
  const { data, error } = await supabase
    .from("boards")
    .insert({ title, user_id: userId })
    .select("id, user_id, title, created_at")
    .single();

  if (error || !data) {
    throw new AppError(500, "Failed to create board.");
  }

  return data;
}

export async function renameBoard(
  supabase: TypedSupabaseClient,
  boardId: string,
  title: string,
): Promise<Board> {
  const { data, error } = await supabase
    .from("boards")
    .update({ title })
    .eq("id", boardId)
    .select("id, user_id, title, created_at")
    .maybeSingle();

  if (error) {
    throw new AppError(500, "Failed to rename board.");
  }

  if (!data) {
    throw new AppError(404, "Board not found.");
  }

  return data;
}

export async function deleteBoard(
  supabase: TypedSupabaseClient,
  boardId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from("boards")
    .delete()
    .eq("id", boardId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new AppError(500, "Failed to delete board.");
  }

  if (!data) {
    throw new AppError(404, "Board not found.");
  }
}
