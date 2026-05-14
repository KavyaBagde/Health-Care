import { useEffect, useState } from "react";
import api from "../../lib/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  age: "",
  gender: "",
  phone: "",
  specialization: "",
  experience: "",
  availability: "",
  consultation_fee: "",
  status: "approved"
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await api.get("/api/admin/doctors");
    setDoctors(data.data);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (doctorId, status) => {
    await api.put(`/api/doctors/${doctorId}/status`, { status });
    load();
  };

  const createDoctor = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/api/doctors/admin-create", {
        ...form,
        age: form.age ? Number(form.age) : null,
        consultation_fee: form.consultation_fee ? Number(form.consultation_fee) : 0
      });
      setForm(initialForm);
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create doctor");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white" onClick={() => setShowModal(true)}>
          Add Doctor
        </button>
      </div>

      {doctors.map((doctor) => (
        <div key={doctor.id} className="glass-card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold">{doctor.user?.name}</h3>
              <p className="text-sm text-slate-500">{doctor.specialization} • {doctor.experience}</p>
              <p className="mt-1 text-sm text-slate-500">Availability: {doctor.availability}</p>
              <p className="mt-1 text-sm text-slate-500">Status: {doctor.status}</p>
            </div>
            <div className="flex gap-3">
              <button className="rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-700" onClick={() => updateStatus(doctor.id, "approved")}>Approve</button>
              <button className="rounded-2xl bg-rose-50 px-4 py-3 font-semibold text-rose-600" onClick={() => updateStatus(doctor.id, "rejected")}>Reject</button>
            </div>
          </div>
        </div>
      ))}

      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form onSubmit={createDoctor} className="glass-card max-h-[90vh] w-full max-w-3xl overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Add Doctor</h2>
              <button type="button" className="text-slate-500" onClick={() => setShowModal(false)}>Close</button>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <input className="input" placeholder="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input" type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className="input" type="password" placeholder="Password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <input className="input" type="number" placeholder="Age" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
              <input className="input" placeholder="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} />
              <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input className="input" placeholder="Specialization" required value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
              <input className="input" placeholder="Experience" required value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
              <input className="input md:col-span-2" placeholder="Availability" required value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} />
              <input className="input" type="number" step="0.01" placeholder="Consultation fee" value={form.consultation_fee} onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })} />
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" className="rounded-2xl border border-slate-200 px-4 py-3 font-semibold" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white">{saving ? "Saving..." : "Save Doctor"}</button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
