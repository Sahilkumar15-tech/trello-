import { useCallback, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { AlertCircle, Info, Search, X } from "lucide-react";
import { createCard, moveCard } from "../../services/api";
import type { BoardList, Card } from "../../types";
import { ListColumn } from "./ListColumn";
import { SearchFilterBar } from "./SearchFilterBar";
import { TaskCard } from "./TaskCard";

const COLUMN_PREFIX = "column:";

function sortCards(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => {
    if (a.position !== b.position) return a.position - b.position;
    return a.created_at.localeCompare(b.created_at);
  });
}

function getColumnId(droppableId: string): string | null {
  return droppableId.startsWith(COLUMN_PREFIX)
    ? droppableId.slice(COLUMN_PREFIX.length)
    : null;
}

const collisionDetection: CollisionDetection = (args) => {
  const pointerHits = pointerWithin(args);
  if (pointerHits.length > 0) {
    const cardHit = pointerHits.find(
      (hit) => !String(hit.id).startsWith(COLUMN_PREFIX),
    );
    return cardHit ? [cardHit] : [pointerHits[0]];
  }
  return closestCorners(args);
};

type BoardViewProps = {
  boardId: string;
  lists: BoardList[];
  initialCards: Card[];
};

export function BoardView({ boardId, lists, initialCards }: BoardViewProps) {
  const [cards, setCards] = useState<Card[]>(() => sortCards(initialCards));
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedListId, setSelectedListId] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [savingMove, setSavingMove] = useState(false);

  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const snapshotRef = useRef<Card[] | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFilterActive =
    normalizedQuery.length > 0 || selectedListId !== "all";
  const dragDisabled = isFilterActive || savingMove;

  // Separate MouseSensor and TouchSensor so mobile devices respect the touch press delay
  // and normal horizontal swiping / vertical scrolling continues to work smoothly.
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 220, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const visibleLists = useMemo(
    () =>
      selectedListId === "all"
        ? lists
        : lists.filter((list) => list.id === selectedListId),
    [lists, selectedListId],
  );

  const cardsByList = useMemo(() => {
    const map = new Map<string, Card[]>();
    for (const list of lists) {
      map.set(list.id, []);
    }

    for (const card of cards) {
      if (selectedListId !== "all" && card.list_id !== selectedListId) {
        continue;
      }
      if (normalizedQuery.length > 0) {
        const matchesTitle = card.title
          .toLowerCase()
          .includes(normalizedQuery);
        const matchesDescription = (card.description ?? "")
          .toLowerCase()
          .includes(normalizedQuery);
        if (!matchesTitle && !matchesDescription) {
          continue;
        }
      }
      map.get(card.list_id)?.push(card);
    }

    for (const [listId, listCards] of map) {
      map.set(listId, sortCards(listCards));
    }

    return map;
  }, [cards, lists, normalizedQuery, selectedListId]);

  const totalVisibleCards = useMemo(() => {
    let count = 0;
    for (const list of visibleLists) {
      count += cardsByList.get(list.id)?.length ?? 0;
    }
    return count;
  }, [cardsByList, visibleLists]);

  const activeCard = useMemo(
    () =>
      activeCardId
        ? cards.find((card) => card.id === activeCardId) ?? null
        : null,
    [activeCardId, cards],
  );

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedListId("all");
  }, []);

  const handleAddCard = useCallback(
    async (listId: string, title: string, description: string | null) => {
      setError(null);
      const created = await createCard(boardId, {
        list_id: listId,
        title,
        description,
      });
      setCards((prev) => sortCards([...prev, created]));
    },
    [boardId],
  );

  const findListId = (droppableId: string, currentCards: Card[]): string | null => {
    const columnId = getColumnId(droppableId);
    if (columnId) return columnId;
    return currentCards.find((card) => card.id === droppableId)?.list_id ?? null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    if (dragDisabled) return;
    setError(null);
    snapshotRef.current = cards;
    setActiveCardId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || dragDisabled) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    setCards((prev) => {
      const movingCard = prev.find((card) => card.id === activeId);
      if (!movingCard) return prev;

      const targetListId = findListId(overId, prev);
      if (!targetListId || movingCard.list_id === targetListId) {
        return prev;
      }

      const targetSiblings = sortCards(
        prev.filter(
          (card) => card.list_id === targetListId && card.id !== activeId,
        ),
      );

      let insertIndex = targetSiblings.length;
      if (!overId.startsWith(COLUMN_PREFIX)) {
        const overIdx = targetSiblings.findIndex((card) => card.id === overId);
        if (overIdx !== -1) {
          const isBelow =
            active.rect.current.translated !== null &&
            active.rect.current.translated.top >
              over.rect.top + over.rect.height / 2;
          insertIndex = overIdx + (isBelow ? 1 : 0);
        }
      }

      // Compute temporary preview position so the card stays in place during drag over.
      let previewPosition = 1024;
      if (targetSiblings.length > 0) {
        if (insertIndex === 0) {
          previewPosition = targetSiblings[0].position - 1024;
        } else if (insertIndex >= targetSiblings.length) {
          previewPosition =
            targetSiblings[targetSiblings.length - 1].position + 1024;
        } else {
          previewPosition =
            (targetSiblings[insertIndex - 1].position +
              targetSiblings[insertIndex].position) /
            2;
        }
      }

      return sortCards(
        prev.map((card) =>
          card.id === activeId
            ? { ...card, list_id: targetListId, position: previewPosition }
            : card,
        ),
      );
    });
  };

  const handleDragCancel = () => {
    setActiveCardId(null);
    if (snapshotRef.current) {
      setCards(snapshotRef.current);
      snapshotRef.current = null;
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    const snapshot = snapshotRef.current;
    snapshotRef.current = null;
    setActiveCardId(null);

    if (!snapshot) return;
    if (!over || dragDisabled) {
      setCards(snapshot);
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    const targetListId = findListId(overId, cards);
    const movingCard = cards.find((card) => card.id === activeId);
    const originalCard = snapshot.find((card) => card.id === activeId);

    if (!targetListId || !movingCard || !originalCard) {
      setCards(snapshot);
      return;
    }

    let targetListCards = sortCards(
      cards.filter((card) => card.list_id === targetListId),
    );
    if (movingCard.list_id !== targetListId) {
      targetListCards.push({ ...movingCard, list_id: targetListId });
    }

    if (!overId.startsWith(COLUMN_PREFIX) && overId !== activeId) {
      const fromIndex = targetListCards.findIndex((card) => card.id === activeId);
      const toIndex = targetListCards.findIndex((card) => card.id === overId);
      if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
        targetListCards = arrayMove(targetListCards, fromIndex, toIndex);
      }
    }

    const targetIndex = targetListCards.findIndex((card) => card.id === activeId);
    const originalListCards = sortCards(
      snapshot.filter((card) => card.list_id === originalCard.list_id),
    );
    const originalIndex = originalListCards.findIndex(
      (card) => card.id === activeId,
    );

    if (
      originalCard.list_id === targetListId &&
      originalIndex === targetIndex
    ) {
      setCards(snapshot);
      return;
    }

    // Apply optimistic order immediately before calling the API.
    const optimisticPositions = new Map<string, number>();
    targetListCards.forEach((card, index) => {
      optimisticPositions.set(card.id, (index + 1) * 1024);
    });

    setCards((prev) =>
      sortCards(
        prev.map((card) => {
          const nextPos = optimisticPositions.get(card.id);
          return nextPos !== undefined
            ? { ...card, list_id: targetListId, position: nextPos }
            : card;
        }),
      ),
    );

    setError(null);
    setSavingMove(true);
    try {
      const response = await moveCard(activeId, {
        list_id: targetListId,
        target_index: targetIndex,
      });

      const serverCardsById = new Map(
        response.cards.map((card) => [card.id, card]),
      );

      setCards((prev) =>
        sortCards(prev.map((card) => serverCardsById.get(card.id) ?? card)),
      );
    } catch (err) {
      // Roll back immediately to the pre-drag snapshot when saving fails.
      setCards(snapshot);
      setError(
        err instanceof Error
          ? `${err.message} Changes were reverted.`
          : "Could not save the card move. Changes were reverted.",
      );
    } finally {
      setSavingMove(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>
            {cards.length} {cards.length === 1 ? "card" : "cards"} across{" "}
            {lists.length} lists
          </span>
          {savingMove ? (
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-medium text-sky-700">
              Saving...
            </span>
          ) : null}
        </div>

        <SearchFilterBar
          searchQuery={searchQuery}
          selectedListId={selectedListId}
          lists={lists}
          isFilterActive={isFilterActive}
          onSearchChange={setSearchQuery}
          onListChange={setSelectedListId}
          onClear={clearFilters}
        />
      </div>

      {isFilterActive ? (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/80 px-3.5 py-2 text-xs font-medium text-sky-800">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Dragging is disabled while search or filter is active so hidden
            cards keep their order.
          </span>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="rounded-md p-0.5 text-red-500 transition hover:bg-red-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {visibleLists.length > 1 ? (
        <p className="mt-3 text-xs font-medium text-slate-500 md:hidden">
          Swipe horizontally between lists. Hold a card briefly to drag it.
        </p>
      ) : null}

      {isFilterActive && totalVisibleCards === 0 ? (
        <section className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3.5 text-base font-semibold text-slate-900">
            No cards found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-600">
            No cards match your current search or list filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Clear
          </button>
        </section>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={(event) => void handleDragEnd(event)}
          onDragCancel={handleDragCancel}
        >
          <div
            className={[
              "board-scroll mt-5 flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory md:grid md:items-start md:overflow-x-visible md:snap-none",
              visibleLists.length === 1
                ? "md:max-w-md md:grid-cols-1"
                : visibleLists.length === 2
                  ? "md:grid-cols-2"
                  : "md:grid-cols-3",
            ].join(" ")}
          >
            {visibleLists.map((list) => (
              <ListColumn
                key={list.id}
                list={list}
                cards={cardsByList.get(list.id) ?? []}
                dragDisabled={dragDisabled}
                isFilterActive={isFilterActive}
                onAddCard={handleAddCard}
              />
            ))}
          </div>

          <DragOverlay>
            {activeCard ? <TaskCard card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
