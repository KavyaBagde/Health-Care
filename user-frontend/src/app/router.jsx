import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import SidebarLayout from "../components/layout/SidebarLayout";
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import ChatbotPage from "../features/chatbot/ChatbotPage";
import DoctorConnectPage from "../features/doctors/DoctorConnectPage";
import ExercisePage from "../features/exercises/ExercisePage";
import HealthHistoryPage from "../features/history/HealthHistoryPage";
import MedicinePage from "../features/medicines/MedicinePage";
import ProfilePage from "../features/profile/ProfilePage";
import VideoRoomPage from "../features/video/VideoRoomPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  {
    element: <ProtectedRoute role="user" />,
    children: [
      {
        element: <SidebarLayout />,
        children: [
          { path: "/", element: <DashboardPage /> },
          { path: "/medicines", element: <MedicinePage /> },
          { path: "/history", element: <HealthHistoryPage /> },
          { path: "/exercises", element: <ExercisePage /> },
          { path: "/doctors", element: <DoctorConnectPage /> },
          { path: "/chatbot", element: <ChatbotPage /> },
          { path: "/profile", element: <ProfilePage /> },
          { path: "/video/:roomId", element: <VideoRoomPage /> }
        ]
      }
    ]
  }
]);
