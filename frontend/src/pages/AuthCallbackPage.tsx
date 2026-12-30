import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { EmailOtpType } from "@supabase/supabase-js";
import { AlertCircle } from "lucide-react";
import { supabase } from "../services/supabase";

const ALLOWED_TYPES = new Set<EmailOtpType>([
  "signup",
  "email",
  "invite",
  "recovery",
  "email_change",
  "magiclink",
]);

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function completeAuth() {
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      const tokenHash = url.searchParams.get("token_hash");
      const type = url.searchParams.get("type") as EmailOtpType | null;
      const errorDesc = url.searchParams.get("error_description");

      if (errorDesc) {
        if (active) setError(errorDesc);
        return;
      }

      if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;
        if (exchangeError) {
          setError(
            "Your confirmation link is invalid or has expired. Please log in or sign up again.",
          );
          return;
        }
        navigate("/boards", { replace: true });
        return;
      }

      if (tokenHash && type && ALLOWED_TYPES.has(type)) {
        const { error: verifyError } = await supabase.auth.verifyOtp({
          type,
          token_hash: tokenHash,
        });
        if (!active) return;
        if (verifyError) {
          setError(
            "Your verification link is invalid or has expired. Please log in or sign up again.",
          );
          return;
        }
        navigate("/boards", { replace: true });
        return;
      }

      // Handle sessions automatically parsed from URL hash fragments by supabase-js.
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data.session) {
        navigate("/boards", { replace: true });
        return;
      }

      setError("Missing verification details in the confirmation link.");
    }

    completeAuth().catch(() => {
      if (active) {
        setError("Unable to verify your email link. Please try again.");
      }
    });

    return () => {
      active = false;
    };
  }, [navigate]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Verification failed
          </h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link
            to="/login"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#1E3A5F] px-5 text-sm font-semibold text-white transition hover:bg-[#162d4b]"
          >
            Go to log in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
        <span
          className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#1E3A5F]"
          aria-hidden="true"
        />
        <span>Confirming your email...</span>
      </div>
    </main>
  );
}
