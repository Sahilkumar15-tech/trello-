export const POSITION_STEP = 1024;
export const MIN_POSITION_GAP = 0.001;

export type PositionedItem = {
  id: string;
  position: number;
};

export type PlacementResult = {
  position: number;
  needsRebalance: boolean;
};

export function getAppendPosition(items: readonly PositionedItem[]): number {
  if (items.length === 0) {
    return POSITION_STEP;
  }

  let maxPosition = items[0].position;
  for (let i = 1; i < items.length; i += 1) {
    if (items[i].position > maxPosition) {
      maxPosition = items[i].position;
    }
  }

  return maxPosition + POSITION_STEP;
}

/**
 * Calculate the midpoint position for inserting a card at `targetIndex`
 * inside `siblings` (sorted ascending by position and excluding the card
 * being moved). Flags `needsRebalance` when neighbours are too close.
 */
export function calculateInsertPosition(
  siblings: readonly PositionedItem[],
  targetIndex: number,
): PlacementResult {
  if (siblings.length === 0) {
    return { position: POSITION_STEP, needsRebalance: false };
  }

  const clampedIndex = Math.max(0, Math.min(targetIndex, siblings.length));

  if (clampedIndex === 0) {
    const first = siblings[0].position;
    if (first <= 0) {
      return { position: first - POSITION_STEP, needsRebalance: false };
    }
    const nextPosition = first / 2;
    const needsRebalance =
      nextPosition < MIN_POSITION_GAP || first - nextPosition < MIN_POSITION_GAP;
    return { position: nextPosition, needsRebalance };
  }

  if (clampedIndex === siblings.length) {
    const last = siblings[siblings.length - 1].position;
    return { position: last + POSITION_STEP, needsRebalance: false };
  }

  const before = siblings[clampedIndex - 1].position;
  const after = siblings[clampedIndex].position;
  const gap = after - before;

  if (!Number.isFinite(gap) || gap <= MIN_POSITION_GAP) {
    return { position: before + gap / 2, needsRebalance: true };
  }

  return { position: before + gap / 2, needsRebalance: false };
}

export function getRebalancedPositions(
  orderedIds: readonly string[],
): Array<{ id: string; position: number }> {
  return orderedIds.map((id, index) => ({
    id,
    position: (index + 1) * POSITION_STEP,
  }));
}
