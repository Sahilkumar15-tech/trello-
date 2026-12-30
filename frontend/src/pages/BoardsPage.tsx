import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Plus, RefreshCw, X } from "lucide-react";
import { LogoutButton } from "../components/auth/LogoutButton";
import { BoardForm } from "../components/boards/BoardForm";
import { BoardGrid } from "../components/boards/BoardGrid";
import { DeleteBoardDialog } from "../components/boards/DeleteBoardDialog";
import { useAuth } from "../context/AuthContext";
import {
  createBoard,
  deleteBoard,
  fetchBoards,
  renameBoard,
} from "../services/api";
import type { Board } from "../types";

export function BoardsPage() {
  const { user } = useAuth();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [boardToDelete, setBoardToDelete] = useState<Board | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadBoards = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBoards();
      setBoards(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your boards.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBoards();
  }, [loadBoards]);

  const handleCreate = async (title: string) => {
    const created = await createBoard(title);
    setBoards((prev) => [created, ...prev]);
    setIsCreating(false);
  };

  const handleRename = async (boardId: string, title: string) => {
    const updated = await renameBoard(boardId, title);
    setBoards((prev) =>
      prev.map((board) => (board.id === boardId ? updated : board)),
    );
  };

  const handleConfirmDelete = async () => {
    if (!boardToDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteBoard(boardToDelete.id);
      setBoards((prev) =>
        prev.filter((board) => board.id !== boardToDelete.id),
      );
      setBoardToDelete(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete the board.",
      );
      setBoardToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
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

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Your boards
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Create a board to track work across To Do, In Progress, and Done.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setIsCreating(true);
            }}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#162d4b]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New board</span>
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => void loadBoards()}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                className="rounded-md p-1 text-red-500 transition hover:bg-red-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {isCreating ? (
          <div className="mt-6">
            <BoardForm
              submitLabel="Create board"
              submittingLabel="Creating..."
              onSubmit={handleCreate}
              onCancel={() => setIsCreating(false)}
            />
          </div>
        ) : null}

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-38 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="h-5 w-2/3 rounded bg-slate-200" />
                <div className="mt-2 h-3.5 w-1/3 rounded bg-slate-100" />
                <div className="mt-10 h-3.5 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : (
          <BoardGrid
            boards={boards}
            onCreateClick={() => setIsCreating(true)}
            onRename={handleRename}
            onDeleteRequest={(board) => setBoardToDelete(board)}
          />
        )}
      </main>

      <DeleteBoardDialog
        open={boardToDelete !== null}
        boardTitle={boardToDelete?.title ?? ""}
        deleting={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setBoardToDelete(null)}
      />
    </div>
  );
}
