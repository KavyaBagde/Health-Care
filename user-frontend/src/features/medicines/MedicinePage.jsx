import { useEffect, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import LoadingState from "../../components/common/LoadingState";
import api from "../../lib/api";
import { formatReminderTime, getReminderTimes, normalizeTimeValue } from "./reminderUtils";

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
  const [timeInput, setTimeInput] = useState("");

  const load = async () => {
    setLoading(true);
    const { data } = await api.get("/api/medicines");
    setItems(data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const addTime = () => {
    const normalized = normalizeTimeValue(timeInput);
    if (!normalized) {
      setError("Choose a valid reminder time.");
      return;
    }
    if (form.time_of_day.includes(normalized)) {
      setError("That reminder time is already added.");
      return;
    }
    setError("");
    setForm({ ...form, time_of_day: [...form.time_of_day, normalized].sort() });
    setTimeInput("");
  };

  const removeTime = (value) => {
    setForm({ ...form, time_of_day: form.time_of_day.filter((item) => item !== value) });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.time_of_day.length) {
      setError("Add at least one reminder time.");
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
    setTimeInput("");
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
        <h2 className="text-2xl font-bold">Medicine Reminder Schedule</h2>
        <div className="mt-5 space-y-3">
          <input className="input" placeholder="Medicine name" required value={form.medicine_name} onChange={(e) => setForm({ ...form, medicine_name: e.target.value })} />
          <input className="input" placeholder="Dose amount" required value={form.dose_amount} onChange={(e) => setForm({ ...form, dose_amount: e.target.value })} />
          <select className="input" value={form.meal_timing} onChange={(e) => setForm({ ...form, meal_timing: e.target.value })}>
            <option value="before_meal">Before meal</option>
            <option value="after_meal">After meal</option>
          </select>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Exact reminder times</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input className="input" type="time" value={timeInput} onChange={(e) => setTimeInput(e.target.value)} />
              <button type="button" className="btn-secondary sm:w-auto" onClick={addTime}>Add time</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {form.time_of_day.length ? form.time_of_day.map((time) => (
                <button
                  key={time}
                  type="button"
                  className="rounded-full bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700"
                  onClick={() => removeTime(time)}
                >
                  {formatReminderTime(time)} x
                </button>
              )) : (
                <p className="text-sm text-slate-500">Add one or more clock times for this medicine.</p>
              )}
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
                  <p className="mt-1 text-sm text-slate-500">{item.dose_amount} - {item.meal_timing.replace("_", " ")}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {getReminderTimes(item).map((time) => (
                      <span key={time} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {formatReminderTime(time)}
                      </span>
                    ))}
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
                      time_of_day: getReminderTimes(item)
                    });
                    setTimeInput("");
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
