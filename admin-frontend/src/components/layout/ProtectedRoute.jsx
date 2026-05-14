import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="glass-card m-8">Checking admin session...</div>;
  if (!user || user.role !== "admin") return <Navigate to="/login" replace />;
  return <Outlet />;
}
