import { Navigate, useLocation } from "react-router-dom";
import { homePathForRole, useAuth, canAccessPath } from "../context/AuthContext";

/** Halaman butuh login */
export function RequireAuth({ children }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) {
    return <Navigate to="/login" state={{ from: loc }} replace />;
  }
  return children;
}

/** Halaman dibatasi peran */
export function RequireRole({ allow, children }) {
  const { user } = useAuth();
  const loc = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: loc }} replace />;
  }

  if (!allow.includes(user.role)) {
    return (
      <Navigate to={homePathForRole(user.role)} replace />
    );
  }

  return children;
}

/** Cek akses path untuk menu (boolean) */
export function useCanSeePath(path) {
  const { user } = useAuth();
  if (!user) return false;
  return canAccessPath(user.role, path);
}
