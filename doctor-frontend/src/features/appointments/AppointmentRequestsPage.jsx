import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../lib/api";

export default function AppointmentRequestsPage() {
  const [items, setItems] = useState([]);

  const load = async () => {
    const { data } = await api.get("/api/appointments");
    setItems(data.data);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/api/appointments/${id}/status`, { status });
    load();
  };

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const isCompleted = item.status === "completed";
        const isRejected = item.status === "rejected";
        const isAccepted = item.status === "accepted";

        return (
          <div key={item.id} className="glass-card">
            <h3 className="text-xl font-bold">{item.patient?.name}</h3>
            <p className="mt-1 text-sm text-slate-500">{item.appointment_date} • {item.appointment_time}</p>
            <p className="mt-1 text-sm text-slate-500">Status: {item.status}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button className="btn-primary disabled:opacity-50" disabled={isCompleted || isRejected || isAccepted} onClick={() => updateStatus(item.id, "accepted")}>Accept</button>
              <button className="rounded-2xl bg-rose-50 px-4 py-3 font-semibold text-rose-600 disabled:opacity-50" disabled={isCompleted || isRejected} onClick={() => updateStatus(item.id, "rejected")}>Reject</button>
              <button className="rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-700 disabled:opacity-50" disabled={isCompleted || !isAccepted} onClick={() => updateStatus(item.id, "completed")}>{isCompleted ? "Completed" : "Complete"}</button>
              {isAccepted ? <Link className="rounded-2xl border border-slate-200 px-4 py-3 font-semibold" to={`/video/${item.id}`}>Join Stream call</Link> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
