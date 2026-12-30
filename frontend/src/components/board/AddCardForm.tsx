import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";

type AddCardFormProps = {
  listId: string;
  onAdd: (title: string, description: string | null) => Promise<void>;
};

export function AddCardForm({ listId, onAdd }: AddCardFormProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setError("Card title is required.");
      return;
    }
    if (trimmedTitle.length > 160) {
      setError("Card title must be 160 characters or fewer.");
      return;
    }
    if (trimmedDescription.length > 2000) {
      setError("Description must be 2,000 characters or fewer.");
      return;
    }

    setSubmitting(true);
    try {
      await onAdd(trimmedTitle, trimmedDescription || null);
      setTitle("");
      setDescription("");
      setOpen(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not add the card.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="inline-flex min-h-10 w-full items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-slate-600 transition hover:bg-white/80 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Add a card</span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-xs"
      noValidate
    >
      <input
        id={`card-title-${listId}`}
        type="text"
        autoFocus
        required
        maxLength={160}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Enter card title..."
        aria-label="Card title"
        className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
      />
      <textarea
        id={`card-desc-${listId}`}
        rows={2}
        maxLength={2000}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Optional description..."
        aria-label="Card description (optional)"
        className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
      />
      {error ? (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#1E3A5F] px-3.5 text-xs font-semibold text-white transition hover:bg-[#162d4b] disabled:opacity-60"
        >
          {submitting ? "Adding..." : "Add card"}
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            setOpen(false);
            setTitle("");
            setDescription("");
            setError(null);
          }}
          aria-label="Cancel adding card"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
