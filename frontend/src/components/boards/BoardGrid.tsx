import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  LayoutGrid,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { Board } from "../../types";
import { BoardForm } from "./BoardForm";

type BoardGridProps = {
  boards: Board[];
  onCreateClick: () => void;
  onRename: (boardId: string, title: string) => Promise<void>;
  onDeleteRequest: (board: Board) => void;
};

function formatDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return "";
  }
}

export function BoardGrid({
  boards,
  onCreateClick,
  onRename,
  onDeleteRequest,
}: BoardGridProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (boards.length === 0) {
    return (
      <section className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <LayoutGrid className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          No boards yet
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-slate-600">
          Create your first board to organize tasks across To Do, In Progress,
          and Done.
        </p>
        <button
          type="button"
          onClick={onCreateClick}
          className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white transition hover:bg-[#162d4b]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create your first board</span>
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Boards list"
      className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {boards.map((board) => {
        const isEditing = editingId === board.id;

        return (
          <article
            key={board.id}
            className="group flex min-h-38 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-sky-300 hover:shadow-md"
          >
            <div className="min-w-0">
              {isEditing ? (
                <BoardForm
                  compact
                  initialTitle={board.title}
                  submitLabel="Save"
                  submittingLabel="Saving..."
                  label={`Rename ${board.title}`}
                  onSubmit={async (nextTitle) => {
                    await onRename(board.id, nextTitle);
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/boards/${board.id}`}
                    className="min-w-0 flex-1 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <h2 className="break-words text-base font-semibold text-slate-900 group-hover:text-[#1E3A5F]">
                      {board.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Created {formatDate(board.created_at)}
                    </p>
                  </Link>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(board.id)}
                      aria-label={`Rename ${board.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRequest(board)}
                      aria-label={`Delete ${board.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {!isEditing ? (
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-medium text-slate-500">
                  To Do · In Progress · Done
                </span>
                <Link
                  to={`/boards/${board.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] transition hover:gap-1.5"
                >
                  <span>Open</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </article>
        );
      })}
    </section>
  );
}
