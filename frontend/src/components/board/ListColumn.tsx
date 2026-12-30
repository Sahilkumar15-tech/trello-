import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { BoardList, Card } from "../../types";
import { AddCardForm } from "./AddCardForm";
import { TaskCard } from "./TaskCard";

type ListColumnProps = {
  list: BoardList;
  cards: Card[];
  dragDisabled: boolean;
  isFilterActive: boolean;
  onAddCard: (
    listId: string,
    title: string,
    description: string | null,
  ) => Promise<void>;
};

const LIST_DOT_COLOR: Record<string, string> = {
  "To Do": "bg-slate-400",
  "In Progress": "bg-sky-500",
  Done: "bg-emerald-500",
};

export function ListColumn({
  list,
  cards,
  dragDisabled,
  isFilterActive,
  onAddCard,
}: ListColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column:${list.id}`,
    disabled: dragDisabled,
    data: {
      type: "column",
      listId: list.id,
    },
  });

  const dotColor = LIST_DOT_COLOR[list.title] ?? "bg-indigo-400";

  return (
    <section
      aria-label={`${list.title} column`}
      className={[
        "flex w-[84vw] max-w-[340px] shrink-0 snap-center flex-col rounded-2xl border bg-slate-200/75 p-3 md:w-auto md:max-w-none md:min-w-0",
        isOver && !dragDisabled
          ? "border-sky-400 bg-sky-50/85 ring-2 ring-sky-400/30"
          : "border-slate-200/90",
      ].join(" ")}
    >
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`}
            aria-hidden="true"
          />
          <h2 className="truncate text-sm font-semibold text-slate-800">
            {list.title}
          </h2>
        </div>
        <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-2xs">
          {cards.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="flex min-h-24 flex-1 flex-col gap-2.5 rounded-xl pb-1"
      >
        <SortableContext
          items={cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <TaskCard key={card.id} card={card} disabled={dragDisabled} />
          ))}
        </SortableContext>

        {cards.length === 0 ? (
          <div className="flex min-h-20 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100/60 px-3 py-4 text-center text-xs text-slate-500">
            {isFilterActive
              ? "No cards found"
              : "No cards yet. Drop a card here or add one below."}
          </div>
        ) : null}
      </div>

      <div className="mt-3 pt-1">
        <AddCardForm
          listId={list.id}
          onAdd={(title, description) => onAddCard(list.id, title, description)}
        />
      </div>
    </section>
  );
}
