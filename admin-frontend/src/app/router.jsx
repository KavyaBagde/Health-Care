import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import SidebarLayout from "../components/layout/SidebarLayout";
import LoginPage from "../features/auth/LoginPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import RecordsPage from "../features/records/RecordsPage";
import RemindersPage from "../features/reminders/RemindersPage";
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
          { path: "/records", element: <RecordsPage /> },
          { path: "/reminders", element: <RemindersPage /> }
        ]
      }
    ]
  }
]);
