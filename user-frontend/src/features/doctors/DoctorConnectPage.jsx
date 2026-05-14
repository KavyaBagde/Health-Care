import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import LoadingState from "../../components/common/LoadingState";
import api from "../../lib/api";
import StreamChatPanel from "./StreamChatPanel";

export default function DoctorConnectPage() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [specialization, setSpecialization] = useState("");
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  const loadDoctors = async () => {
    const { data } = await api.get(`/api/doctors${specialization ? `?specialization=${specialization}` : ""}`);
    setDoctors(data.data);
  };

  const loadAppointments = async () => {
    const { data } = await api.get("/api/appointments");
    setAppointments(data.data);
  };

  useEffect(() => {
    loadDoctors();
    loadAppointments();
  }, []);

  const bookAppointment = async (doctorId) => {
    const appointment_date = prompt("Appointment date (YYYY-MM-DD)");
    const appointment_time = prompt("Appointment time (e.g. 10:30 AM)");
    if (!appointment_date || !appointment_time) return;
    await api.post("/api/appointments", { doctor_id: doctorId, appointment_date, appointment_time });
    loadAppointments();
  };

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Doctor Connect</h2>
            <p className="mt-2 text-sm text-slate-500">Browse specialists, book appointments, chat with Stream, and join Stream video calls when approved.</p>
          </div>
          <div className="flex gap-3">
            <input className="input w-64" placeholder="Filter by specialization" value={specialization} onChange={(e) => setSpecialization(e.target.value)} />
            <button className="btn-primary" onClick={loadDoctors}>Filter</button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          {doctors.length === 0 ? (
            <LoadingState label="Loading doctors..." />
          ) : (
            doctors.map((doctor) => (
              <div key={doctor.id} className="glass-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold">{doctor.user?.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{doctor.specialization} • {doctor.experience}</p>
                    <p className="mt-1 text-sm text-slate-500">{doctor.availability}</p>
                    <p className="mt-1 text-sm text-slate-500">Consultation fee: Rs. {doctor.consultation_fee}</p>
                  </div>
                  <div className="flex gap-3">
                    <button className="btn-primary" onClick={() => bookAppointment(doctor.id)}>Book appointment</button>
                  </div>
                </div>
              </div>
            ))
          )}
          {appointments.length ? (
            <div className="glass-card p-5">
              <h3 className="text-xl font-bold">My Appointments</h3>
              <div className="mt-4 space-y-3">
                {appointments.map((appointment) => {
                  const canCommunicate = appointment.status === "accepted" || appointment.status === "completed";
                  return (
                    <div key={appointment.id} className="rounded-2xl border border-slate-100 p-4">
                      <p className="font-semibold text-slate-900">{appointment.doctor?.user?.name}</p>
                      <p className="text-sm text-slate-500">{appointment.appointment_date} • {appointment.appointment_time}</p>
                      <p className="mt-1 text-sm capitalize text-slate-500">Status: {appointment.status}</p>
                      <div className="mt-3 flex flex-wrap gap-3">
                        <button
                          className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold"
                          disabled={!canCommunicate}
                          onClick={() => setSelectedAppointmentId(appointment.id)}
                        >
                          Open Stream chat
                        </button>
                        {appointment.status === "accepted" ? (
                          <Link className="inline-flex rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700" to={`/video/${appointment.id}`}>
                            Join Stream call
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {selectedAppointmentId ? (
          <StreamChatPanel appointmentId={selectedAppointmentId} />
        ) : (
          <EmptyState title="No Stream chat selected" description="Choose an accepted or completed appointment to open the Stream conversation." />
        )}
      </div>
    </div>
  );
}
