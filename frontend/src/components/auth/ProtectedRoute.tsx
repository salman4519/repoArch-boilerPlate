import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

/**
 * Renders child routes only for a signed-in user (optionally with one of `roles`).
 * UI-only convenience — the API enforces every permission on its own.
 */
export default function ProtectedRoute({ roles }: { roles?: string[] }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900" />
            </div>
        );
    }
    if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
    return <Outlet />;
}

/** For /login and /register: send signed-in users to the dashboard. */
export function GuestRoute() {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
