import { Navigate, useLocation } from "react-router-dom";
import { AuthForm } from "../components/auth/AuthForm";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const state = location.state as { error?: string } | null;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <span
          className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#1E3A5F]"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/boards" replace />;
  }

  return <AuthForm mode="login" initialError={state?.error} />;
}
