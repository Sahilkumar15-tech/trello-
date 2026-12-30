import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <span
            className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#1E3A5F]"
            aria-hidden="true"
          />
          <span>Loading TaskBoard...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
