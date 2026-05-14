import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const items = [
  { to: "/", label: "Dashboard" },
  { to: "/appointments", label: "Appointment Requests" },
  { to: "/patients", label: "Patient History" },
  { to: "/chat", label: "Chat" },
  { to: "/profile", label: "Profile" }
];

export default function SidebarLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="bg-slate-950 p-6 text-white">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200">Doctor Portal</p>
        <h1 className="mt-3 text-2xl font-extrabold">{user?.name}</h1>
        <nav className="mt-8 space-y-2">
          {items.map((item) => (
            <Link key={item.to} to={item.to} className={`block rounded-2xl px-4 py-3 ${pathname === item.to ? "bg-white/15" : "text-slate-300 hover:bg-white/10"}`}>
              {item.label}
            </Link>
          ))}
          <button className="w-full rounded-2xl border border-white/10 px-4 py-3 text-left text-slate-300" onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </nav>
      </aside>
      <main className="p-4 md:p-8"><div className="mx-auto max-w-7xl"><Outlet /></div></main>
    </div>
  );
}
