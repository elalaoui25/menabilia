import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { hasModuleAccess } from "../modules";

export function ProtectedRoute({ children, module }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="page-loading">Chargement…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (module && !hasModuleAccess(user, module)) {
    return <Navigate to="/" replace />;
  }
  return children;
}
