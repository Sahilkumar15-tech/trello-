import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { LogoutButton } from "../components/auth/LogoutButton";
import { BoardView } from "../components/board/BoardView";
import { BoardForm } from "../components/boards/BoardForm";
import { DeleteBoardDialog } from "../components/boards/DeleteBoardDialog";
import { useAuth } from "../context/AuthContext";
import {
  ApiError,
  deleteBoard,
  fetchBoardById,
  renameBoard,
} from "../services/api";
import type { BoardWithDetails } from "../types";
import { NotFoundPage } from "./NotFoundPage";

export function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [board, setBoard] = useState<BoardWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadBoard = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const data = await fetchBoardById(id);
      setBoard(data);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
        setNotFound(true);
      } else {
        setError(
          err instanceof Error ? err.message : "Could not load this board.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  const handleRename = async (nextTitle: string) => {
    if (!board) return;
    const updated = await renameBoard(board.id, nextTitle);
    setBoard((prev) => (prev ? { ...prev, title: updated.title } : null));
    setIsRenaming(false);
  };

  const handleConfirmDelete = async () => {
    if (!board) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteBoard(board.id);
      navigate("/boards", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete the board.",
      );
      setShowDeleteDialog(false);
    } finally {
      setDeleting(false);
    }
  };

  if (notFound) {
    return (
      <NotFoundPage
        title="Board not found"
        description="This board doesn't exist or you don't have permission to view it."
        actionTo="/boards"
        actionLabel="Back to boards"
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-15 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/boards"
            className="inline-flex shrink-0 items-center gap-2.5 text-slate-900"
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="#1E3A5F" />
              <rect x="6" y="7" width="5.5" height="18" rx="1.75" fill="#F8FAFC" />
              <rect x="13.25" y="7" width="5.5" height="12.5" rx="1.75" fill="#38BDF8" />
              <rect x="20.5" y="7" width="5.5" height="15.5" rx="1.75" fill="#F8FAFC" opacity="0.88" />
            </svg>
            <span className="text-lg font-bold tracking-tight">TaskBoard</span>
          </Link>

          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span
              className="hidden max-w-56 truncate rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:inline-block"
              title={user?.email}
            >
              {user?.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-6">
        <div className="mb-3">
          <Link
            to="/boards"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#1E3A5F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All boards</span>
          </Link>

          {board ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {isRenaming ? (
                <div className="w-full max-w-sm">
                  <BoardForm
                    compact
                    initialTitle={board.title}
                    submitLabel="Save"
                    submittingLabel="Saving..."
                    label="Rename board"
                    onSubmit={handleRename}
                    onCancel={() => setIsRenaming(false)}
                  />
                </div>
              ) : (
                <>
                  <h1 className="break-words text-2xl font-bold tracking-tight text-slate-900">
                    {board.title}
                  </h1>
                  <button
                    type="button"
                    onClick={() => setIsRenaming(true)}
                    aria-label="Rename board"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteDialog(true)}
                    aria-label="Delete board"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          ) : null}
        </div>

        {loading ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, colIdx) => (
              <div
                key={colIdx}
                className="rounded-2xl border border-slate-200 bg-slate-200/70 p-3"
              >
                <div className="mb-3 h-5 w-24 animate-pulse rounded bg-slate-300" />
                <div className="space-y-2.5">
                  <div className="h-18 animate-pulse rounded-xl bg-white" />
                  <div className="h-18 animate-pulse rounded-xl bg-white" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-white px-6 py-12 text-center shadow-xs"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              Could not load board
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadBoard()}
              className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white transition hover:bg-[#162d4b]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try again</span>
            </button>
          </div>
        ) : board ? (
          <BoardView
            boardId={board.id}
            lists={board.lists}
            initialCards={board.cards}
          />
        ) : null}
      </main>

      <DeleteBoardDialog
        open={showDeleteDialog}
        boardTitle={board?.title ?? ""}
        deleting={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
