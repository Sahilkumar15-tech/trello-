import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { Card } from "../../types";

type TaskCardProps = {
  card: Card;
  disabled?: boolean;
  isOverlay?: boolean;
};

export function TaskCard({
  card,
  disabled = false,
  isOverlay = false,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    disabled,
    data: {
      type: "card",
      listId: card.list_id,
    },
  });

  if (isOverlay) {
    return (
      <div className="cursor-grabbing rounded-xl border border-sky-400 bg-white p-3.5 shadow-xl ring-2 ring-sky-500/25">
        <div className="flex items-start gap-2">
          <GripVertical
            className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="break-words text-sm font-medium leading-snug text-slate-900">
              {card.title}
            </p>
            {card.description ? (
              <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-600">
                {card.description}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...attributes}
      {...(disabled ? {} : listeners)}
      aria-label={
        disabled
          ? card.title
          : `${card.title}. Press space or hold to drag and reorder.`
      }
      className={[
        "group select-none rounded-xl border bg-white p-3.5 transition",
        disabled
          ? "cursor-default border-slate-200/90 shadow-xs"
          : "cursor-grab border-slate-200/90 shadow-xs hover:border-slate-300 hover:shadow-sm active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-1",
        isDragging ? "border-dashed border-sky-400 opacity-35" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-start gap-2">
        {!disabled ? (
          <GripVertical
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-slate-500"
            aria-hidden="true"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-medium leading-snug text-slate-900">
            {card.title}
          </h3>
          {card.description ? (
            <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-600">
              {card.description}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
