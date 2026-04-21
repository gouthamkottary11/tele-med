import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

/**
 * Wraps any route that requires authentication.
 * - Shows a spinner while the session is being rehydrated.
 * - Redirects unauthenticated users to /login, preserving the intended path.
 * - Optionally restricts access to specific roles via the `roles` prop.
 *
 * Usage:
 *   <ProtectedRoute>           — any authenticated user
 *   <ProtectedRoute roles={["doctor"]}>  — doctors only
 */
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location          = useLocation();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" />
      </div>
    );
  }

  if (!user) {
    // Preserve the attempted URL so we can redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
