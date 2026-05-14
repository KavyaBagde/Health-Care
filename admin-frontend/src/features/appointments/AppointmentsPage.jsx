import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function AppointmentsPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get("/api/admin/appointments").then(({ data }) => setItems(data.data));
  }, []);

  return (
    <div className="glass-card overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-slate-500">
            <th className="py-3">Patient</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Room</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-slate-100">
              <td className="py-3">{item.patient?.name}</td>
              <td>{item.doctor?.user?.name}</td>
              <td>{item.appointment_date}</td>
              <td>{item.appointment_time}</td>
              <td className="capitalize">{item.status}</td>
              <td>{item.meeting_room_id}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
