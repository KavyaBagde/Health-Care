import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoadingState from "../common/LoadingState";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState label="Checking doctor session..." />;
  if (!user || user.role !== "doctor") return <Navigate to="/login" replace />;
  return <Outlet />;
}
