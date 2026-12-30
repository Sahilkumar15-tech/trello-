import {
  AppError,
  type Card,
  type MoveCardResult,
  type TypedSupabaseClient,
} from "../types/index.js";
import {
  calculateInsertPosition,
  getAppendPosition,
  getRebalancedPositions,
} from "../utils/position.js";

export async function createCard(
  supabase: TypedSupabaseClient,
  boardId: string,
  listId: string,
  title: string,
  description: string | null,
): Promise<Card> {
  const { data: list, error: listError } = await supabase
    .from("lists")
    .select("id, board_id")
    .eq("id", listId)
    .eq("board_id", boardId)
    .maybeSingle();

  if (listError) {
    throw new AppError(500, "Failed to verify list.");
  }

  if (!list) {
    throw new AppError(404, "List not found.");
  }

  const { data: existingCards, error: existingError } = await supabase
    .from("cards")
    .select("id, position")
    .eq("board_id", boardId)
    .eq("list_id", listId)
    .order("position", { ascending: true });

  if (existingError) {
    throw new AppError(500, "Failed to calculate card order.");
  }

  const position = getAppendPosition(existingCards ?? []);

  const { data: created, error: insertError } = await supabase
    .from("cards")
    .insert({
      board_id: boardId,
      list_id: listId,
      title,
      description,
      position,
    })
    .select("id, board_id, list_id, title, description, position, created_at")
    .single();

  if (insertError || !created) {
    throw new AppError(500, "Failed to create card.");
  }

  return created;
}

export async function moveCard(
  supabase: TypedSupabaseClient,
  cardId: string,
  targetListId: string,
  targetIndex: number,
): Promise<MoveCardResult> {
  const { data: movingCard, error: cardError } = await supabase
    .from("cards")
    .select("id, board_id, list_id, title, description, position, created_at")
    .eq("id", cardId)
    .maybeSingle();

  if (cardError) {
    throw new AppError(500, "Failed to load card.");
  }

  if (!movingCard) {
    throw new AppError(404, "Card not found.");
  }

  const [targetListRes, targetCardsRes] = await Promise.all([
    supabase
      .from("lists")
      .select("id, board_id")
      .eq("id", targetListId)
      .eq("board_id", movingCard.board_id)
      .maybeSingle(),
    supabase
      .from("cards")
      .select("id, board_id, list_id, title, description, position, created_at")
      .eq("board_id", movingCard.board_id)
      .eq("list_id", targetListId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (targetListRes.error || targetCardsRes.error) {
    throw new AppError(500, "Failed to load destination list.");
  }

  if (!targetListRes.data) {
    throw new AppError(404, "Target list not found.");
  }

  const siblings = (targetCardsRes.data ?? []).filter(
    (card) => card.id !== movingCard.id,
  );
  const clampedIndex = Math.max(0, Math.min(targetIndex, siblings.length));
  const placement = calculateInsertPosition(siblings, clampedIndex);

  if (placement.needsRebalance) {
    const orderedIds = [
      ...siblings.slice(0, clampedIndex).map((card) => card.id),
      movingCard.id,
      ...siblings.slice(clampedIndex).map((card) => card.id),
    ];

    const updates = getRebalancedPositions(orderedIds);
    const results = await Promise.all(
      updates.map(({ id, position }) =>
        supabase
          .from("cards")
          .update({ list_id: targetListId, position })
          .eq("id", id)
          .eq("board_id", movingCard.board_id)
          .select("id, board_id, list_id, title, description, position, created_at")
          .single(),
      ),
    );

    const updatedCards: Card[] = [];
    for (const result of results) {
      if (result.error || !result.data) {
        throw new AppError(500, "Failed to rebalance card order.");
      }
      updatedCards.push(result.data);
    }

    updatedCards.sort((a, b) => a.position - b.position);
    return { cards: updatedCards, rebalanced: true };
  }

  const { data: updated, error: updateError } = await supabase
    .from("cards")
    .update({
      list_id: targetListId,
      position: placement.position,
    })
    .eq("id", movingCard.id)
    .eq("board_id", movingCard.board_id)
    .select("id, board_id, list_id, title, description, position, created_at")
    .single();

  if (updateError || !updated) {
    throw new AppError(500, "Failed to save card position.");
  }

  return { cards: [updated], rebalanced: false };
}
