import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/api/appointments").then(({ data }) => {
      const items = data.data;
      const today = new Date().toISOString().slice(0, 10);
      setStats({
        total: items.length,
        pending: items.filter((item) => item.status === "pending").length,
        completed: items.filter((item) => item.status === "completed").length,
        today: items.filter((item) => item.appointment_date === today).length
      });
    });
  }, []);

  if (!stats) return <div className="glass-card">Loading dashboard...</div>;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {[
        ["Total appointments", stats.total],
        ["Pending requests", stats.pending],
        ["Completed consultations", stats.completed],
        ["Today's appointments", stats.today]
      ].map(([title, value]) => (
        <div key={title} className="glass-card">
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-3 text-4xl font-extrabold">{value}</p>
        </div>
      ))}
    </div>
  );
}
