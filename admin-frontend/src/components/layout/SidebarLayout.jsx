import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const items = [
  { to: "/", label: "Dashboard" },
  { to: "/users", label: "Manage Users" },
  { to: "/doctors", label: "Manage Doctors" },
  { to: "/records", label: "Health Records" },
  { to: "/appointments", label: "Appointments" }
];

export default function SidebarLayout() {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="bg-slate-950 p-6 text-white">
        <h1 className="text-2xl font-extrabold">Admin Control</h1>
        <nav className="mt-8 space-y-2">
          {items.map((item) => (
            <Link key={item.to} to={item.to} className={`block rounded-2xl px-4 py-3 ${pathname === item.to ? "bg-white/15" : "text-slate-300 hover:bg-white/10"}`}>{item.label}</Link>
          ))}
          <button className="w-full rounded-2xl border border-white/10 px-4 py-3 text-left text-slate-300" onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </nav>
      </aside>
      <main className="p-4 md:p-8"><div className="mx-auto max-w-7xl"><Outlet /></div></main>
    </div>
  );
}
