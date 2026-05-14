import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import SidebarLayout from "../components/layout/SidebarLayout";
import LoginPage from "../features/auth/LoginPage";
import AppointmentsPage from "../features/appointments/AppointmentsPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import DoctorsPage from "../features/doctors/DoctorsPage";
import RecordsPage from "../features/doctors/RecordsPage";
import UsersPage from "../features/users/UsersPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <SidebarLayout />,
        children: [
          { path: "/", element: <DashboardPage /> },
          { path: "/users", element: <UsersPage /> },
          { path: "/doctors", element: <DoctorsPage /> },
          { path: "/records", element: <RecordsPage /> },
          { path: "/appointments", element: <AppointmentsPage /> }
        ]
      }
    ]
  }
]);
