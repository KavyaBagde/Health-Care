import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ReminderAlertSystem from "../../features/medicines/ReminderAlertSystem";

const items = [
  { to: "/", label: "Dashboard" },
  { to: "/medicines", label: "Medicine Reminders" },
  { to: "/history", label: "Health History" },
  { to: "/exercises", label: "Recommended Exercise" },
  { to: "/chatbot", label: "AI Chatbot" },
  { to: "/profile", label: "Profile" }
];

export default function SidebarLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <ReminderAlertSystem />
      <aside className="border-b border-white/80 bg-slate-950 px-6 py-8 text-white lg:border-b-0 lg:border-r">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-200">MediMate</p>
          <h1 className="mt-2 text-2xl font-extrabold">Medicine Reminder</h1>
          <p className="mt-3 text-sm text-slate-300">Welcome back, {user?.name}</p>
        </div>
        <nav className="mt-8 space-y-2">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`block rounded-2xl px-4 py-3 text-sm transition ${
                pathname === item.to ? "bg-cyan-400/20 text-white" : "text-slate-300 hover:bg-white/10"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="w-full rounded-2xl border border-white/10 px-4 py-3 text-left text-sm text-slate-300 transition hover:bg-white/10"
          >
            Logout
          </button>
        </nav>
      </aside>
      <main className="p-4 md:p-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
