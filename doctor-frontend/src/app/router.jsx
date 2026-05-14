import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import SidebarLayout from "../components/layout/SidebarLayout";
import LoginPage from "../features/auth/LoginPage";
import AppointmentRequestsPage from "../features/appointments/AppointmentRequestsPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import ChatPage from "../features/chat/ChatPage";
import PatientHistoryPage from "../features/patients/PatientHistoryPage";
import ProfilePage from "../features/profile/ProfilePage";
import VideoRoomPage from "../features/video/VideoRoomPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <SidebarLayout />,
        children: [
          { path: "/", element: <DashboardPage /> },
          { path: "/appointments", element: <AppointmentRequestsPage /> },
          { path: "/patients", element: <PatientHistoryPage /> },
          { path: "/chat", element: <ChatPage /> },
          { path: "/profile", element: <ProfilePage /> },
          { path: "/video/:roomId", element: <VideoRoomPage /> }
        ]
      }
    ]
  }
]);
