import { useState, type FormEvent } from "react";

type BoardFormProps = {
  initialTitle?: string;
  submitLabel: string;
  submittingLabel: string;
  placeholder?: string;
  label?: string;
  compact?: boolean;
  onSubmit: (title: string) => Promise<void>;
  onCancel: () => void;
};

export function BoardForm({
  initialTitle = "",
  submitLabel,
  submittingLabel,
  placeholder = "e.g. Product Launch, Weekly Sprint",
  label = "Board title",
  compact = false,
  onSubmit,
  onCancel,
}: BoardFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmed = title.trim();
    if (!trimmed) {
      setError("Board title is required.");
      return;
    }
    if (trimmed.length > 100) {
      setError("Board title must be 100 characters or fewer.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(trimmed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save the board.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="space-y-2" noValidate>
        <input
          type="text"
          autoFocus
          maxLength={100}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={placeholder}
          aria-label={label}
          className="min-h-10 w-full rounded-lg border border-sky-400 bg-white px-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/25"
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
            className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#1E3A5F] px-3 text-xs font-semibold text-white transition hover:bg-[#162d4b] disabled:opacity-60"
          >
            {submitting ? submittingLabel : submitLabel}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-sky-200 bg-white p-5 shadow-sm"
      noValidate
    >
      <label
        htmlFor="board-form-title"
        className="block text-sm font-semibold text-slate-900"
      >
        {label}
      </label>
      <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
        <input
          id="board-form-title"
          type="text"
          autoFocus
          maxLength={100}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={placeholder}
          className="min-h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white transition hover:bg-[#162d4b] disabled:opacity-60 sm:flex-initial"
          >
            {submitting ? submittingLabel : submitLabel}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </form>
  );
}
