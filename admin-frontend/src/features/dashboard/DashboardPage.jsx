import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/api/admin/stats").then(({ data }) => setStats(data.data));
  }, []);

  if (!stats) return <div className="glass-card">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card"><p className="text-sm text-slate-500">Total users</p><p className="mt-3 text-4xl font-extrabold">{stats.totals.users}</p></div>
        <div className="glass-card"><p className="text-sm text-slate-500">Total reminders</p><p className="mt-3 text-4xl font-extrabold">{stats.totals.reminders}</p></div>
        <div className="glass-card"><p className="text-sm text-slate-500">Active reminders</p><p className="mt-3 text-4xl font-extrabold">{stats.totals.active_reminders}</p></div>
        <div className="glass-card"><p className="text-sm text-slate-500">Reports</p><p className="mt-3 text-4xl font-extrabold">{stats.totals.reports}</p></div>
      </div>
      <div className="glass-card">
        <h3 className="text-xl font-bold">Reminder Status</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {stats.reminder_status.map((item) => (
            <div key={item.status} className="rounded-2xl border border-slate-100 p-4">
              <p className="capitalize text-slate-500">{item.status}</p>
              <p className="mt-2 text-2xl font-bold">{item.count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
