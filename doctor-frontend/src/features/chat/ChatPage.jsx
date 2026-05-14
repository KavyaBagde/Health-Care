import { useEffect, useState } from "react";
import StreamChatPanel from "./StreamChatPanel";
import api from "../../lib/api";

export default function ChatPage() {
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  useEffect(() => {
    api.get("/api/appointments").then(({ data }) => setAppointments(data.data));
  }, []);

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <div className="glass-card space-y-3">
        {appointments.map((item) => {
          const canCommunicate = item.status === "accepted" || item.status === "completed";
          return (
            <button
              key={item.id}
              disabled={!canCommunicate}
              className="w-full rounded-2xl border border-slate-100 p-4 text-left disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => setSelectedAppointmentId(item.id)}
            >
              <p className="font-semibold">{item.patient?.name}</p>
              <p className="text-sm text-slate-500">{item.appointment_date}</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-slate-400">{item.status}</p>
            </button>
          );
        })}
      </div>
      <StreamChatPanel appointmentId={selectedAppointmentId} />
    </div>
  );
}
