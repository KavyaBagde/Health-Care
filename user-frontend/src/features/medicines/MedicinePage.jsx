import { useEffect, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import LoadingState from "../../components/common/LoadingState";
import api from "../../lib/api";

const TIME_OPTIONS = [
  { key: "morning", label: "Morning", time: "9:00 AM" },
  { key: "afternoon", label: "Afternoon", time: "1:00 PM" },
  { key: "evening", label: "Evening", time: "5:30 PM" },
  { key: "night", label: "Night", time: "8:30 PM" }
];

const initialForm = {
  medicine_name: "",
  dose_amount: "",
  meal_timing: "after_meal",
  time_of_day: [],
  repeat_type: "daily",
  custom_days: "",
  start_date: "",
  end_date: "",
  is_active: true
};

export default function MedicinePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    const { data } = await api.get("/api/medicines");
    setItems(data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleTime = (slot) => {
    const current = Array.isArray(form.time_of_day) ? form.time_of_day : [];
    const next = current.includes(slot)
      ? current.filter((item) => item !== slot)
      : [...current, slot];
    setForm({ ...form, time_of_day: next });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.time_of_day.length) {
      setError("Select at least one reminder slot.");
      return;
    }
    setError("");
    setSaving(true);
    if (editingId) {
      await api.put(`/api/medicines/${editingId}`, form);
    } else {
      await api.post("/api/medicines", form);
    }
    setForm(initialForm);
    setEditingId(null);
    setSaving(false);
    load();
  };

  const remove = async (id) => {
    await api.delete(`/api/medicines/${id}`);
    load();
  };

  if (loading) return <LoadingState label="Loading medicine reminders..." />;

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <form onSubmit={submit} className="glass-card p-6">
        <h2 className="text-2xl font-bold">Daily Medicine Reminder</h2>
        <div className="mt-5 space-y-3">
          <input className="input" placeholder="Medicine name" required value={form.medicine_name} onChange={(e) => setForm({ ...form, medicine_name: e.target.value })} />
          <input className="input" placeholder="Dose amount" required value={form.dose_amount} onChange={(e) => setForm({ ...form, dose_amount: e.target.value })} />
          <select className="input" value={form.meal_timing} onChange={(e) => setForm({ ...form, meal_timing: e.target.value })}>
            <option value="before_meal">Before meal</option>
            <option value="after_meal">After meal</option>
          </select>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Reminder slots</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {TIME_OPTIONS.map((option) => {
                const selected = form.time_of_day.includes(option.key);
                return (
                  <label
                    key={option.key}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${
                      selected ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-white"
                    }`}
                  >
                    <input type="checkbox" checked={selected} onChange={() => toggleTime(option.key)} />
                    <div>
                      <p className="font-semibold text-slate-900">{option.label}</p>
                      <p className="text-xs text-slate-500">Default time: {option.time}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
          <select className="input" value={form.repeat_type} onChange={(e) => setForm({ ...form, repeat_type: e.target.value })}>
            <option>daily</option>
            <option>alternate_days</option>
            <option>custom_days</option>
            <option>continuous</option>
          </select>
          {form.repeat_type === "custom_days" ? <input className="input" placeholder="Custom days (Mon, Wed, Fri)" value={form.custom_days} onChange={(e) => setForm({ ...form, custom_days: e.target.value })} /> : null}
          <label className="block text-sm font-semibold text-slate-700">
            Start date
            <input className="input mt-2" type="date" required value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            End date
            <input className="input mt-2" type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
          </label>
          <label className="flex items-center gap-3 text-sm text-slate-600">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Active reminder
          </label>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <button className="btn-primary w-full">{saving ? "Saving..." : editingId ? "Update Reminder" : "Add Reminder"}</button>
        </div>
      </form>

      <div className="space-y-4">
        {items.length === 0 ? (
          <EmptyState title="No reminders yet" description="Add your first medicine schedule to start tracking daily intake." />
        ) : (
          items.map((item) => (
            <div key={item.id} className="glass-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{item.medicine_name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{item.dose_amount} • {item.meal_timing.replace("_", " ")}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(item.time_of_day || []).map((slot) => {
                      const details = TIME_OPTIONS.find((option) => option.key === slot);
                      return (
                        <span key={slot} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {details?.label || slot} {details ? `• ${details.time}` : ""}
                        </span>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-sm text-slate-500">Repeat: {item.repeat_type.replace("_", " ")} {item.custom_days ? `(${item.custom_days})` : ""}</p>
                  <p className="mt-1 text-sm text-slate-500">From {item.start_date} to {item.end_date || "ongoing"}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{item.is_active ? "Active" : "Inactive"}</span>
              </div>
              <div className="mt-4 flex gap-3">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setEditingId(item.id);
                    setForm({
                      ...item,
                      time_of_day: Array.isArray(item.time_of_day) ? item.time_of_day : []
                    });
                  }}
                >
                  Edit
                </button>
                <button className="rounded-2xl bg-rose-50 px-4 py-3 font-semibold text-rose-600" onClick={() => remove(item.id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
