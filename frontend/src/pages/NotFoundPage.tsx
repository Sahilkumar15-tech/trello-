import { Link } from "react-router-dom";
import { ArrowLeft, SearchX } from "lucide-react";

type NotFoundPageProps = {
  title?: string;
  description?: string;
  actionTo?: string;
  actionLabel?: string;
};

export function NotFoundPage({
  title = "Page not found",
  description = "The page you are looking for does not exist.",
  actionTo = "/boards",
  actionLabel = "Back to TaskBoard",
}: NotFoundPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        <Link
          to={actionTo}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white transition hover:bg-[#162d4b]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{actionLabel}</span>
        </Link>
      </div>
    </main>
  );
}
