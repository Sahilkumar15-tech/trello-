import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, MailCheck } from "lucide-react";
import { isSupabaseConfigured, supabase } from "../../services/supabase";

type AuthFormProps = {
  mode: "login" | "signup";
  initialError?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatAuthError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Please confirm your email before logging in. Check your inbox for the verification link.";
  }
  if (
    normalized.includes("already registered") ||
    normalized.includes("already been registered")
  ) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (normalized.includes("password should be at least")) {
    return "Password must be at least 8 characters long.";
  }
  if (normalized.includes("rate limit")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  return message || "Authentication failed. Please try again.";
}

function BrandMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className="h-8 w-8 shrink-0"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#1E3A5F" />
      <rect x="6" y="7" width="5.5" height="18" rx="1.75" fill="#F8FAFC" />
      <rect x="13.25" y="7" width="5.5" height="12.5" rx="1.75" fill="#38BDF8" />
      <rect
        x="20.5"
        y="7"
        width="5.5"
        height="15.5"
        rx="1.75"
        fill="#F8FAFC"
        opacity="0.88"
      />
    </svg>
  );
}

export function AuthForm({ mode, initialError }: AuthFormProps) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!isSupabaseConfigured) {
      setError(
        "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.",
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Email is required.");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }
    if (isSignup && password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signupError) {
          setError(formatAuthError(signupError.message));
          return;
        }

        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setError(
            "An account with this email already exists. Try logging in instead.",
          );
          return;
        }

        if (data.session) {
          navigate("/boards", { replace: true });
          return;
        }

        setConfirmEmail(trimmedEmail);
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (loginError) {
          setError(formatAuthError(loginError.message));
          return;
        }

        navigate("/boards", { replace: true });
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmEmail) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-slate-100 px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Check your email
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            We sent a confirmation link to{" "}
            <span className="font-semibold text-slate-900">{confirmEmail}</span>
            . Open the link to verify your TaskBoard account.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#1E3A5F] px-4 text-sm font-semibold text-white transition hover:bg-[#162d4b]"
          >
            Back to log in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <span className="text-xl font-bold tracking-tight text-slate-900">
            TaskBoard
          </span>
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          {isSignup
            ? "Sign up to organize your tasks across boards and lists."
            : "Log in with your email and password to access your boards."}
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={
                isSignup ? "At least 8 characters" : "Enter your password"
              }
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
            {isSignup ? (
              <p className="mt-1.5 text-xs text-slate-500">
                Use at least 8 characters.
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#1E3A5F] px-4 text-sm font-semibold text-white transition hover:bg-[#162d4b] focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 disabled:opacity-60"
          >
            {submitting
              ? isSignup
                ? "Creating account..."
                : "Logging in..."
              : isSignup
                ? "Sign up"
                : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            to={isSignup ? "/login" : "/signup"}
            className="font-semibold text-[#1E3A5F] hover:underline"
          >
            {isSignup ? "Log in" : "Sign up"}
          </Link>
        </p>
      </div>
    </main>
  );
}
