import { useEffect, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import LoadingState from "../../components/common/LoadingState";
import { API_BASE_URL } from "../../lib/api";
import api from "../../lib/api";

const initialForm = {
  cause_name: "",
  affected_duration: "",
  diagnosed_by: "",
  notes: "",
  report_file_path: ""
};

export default function HealthHistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get("/api/health-history");
    setItems(data.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const uploadReport = async (file) => {
    const formData = new FormData();
    formData.append("report", file);
    const { data } = await api.post("/api/health-history/upload-report", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    setForm((prev) => ({ ...prev, report_file_path: data.data.report_file_path }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (editingId) await api.put(`/api/health-history/${editingId}`, form);
    else await api.post("/api/health-history", form);
    setEditingId(null);
    setForm(initialForm);
    load();
  };

  const remove = async (id) => {
    await api.delete(`/api/health-history/${id}`);
    load();
  };

  if (loading) return <LoadingState label="Loading your health history..." />;

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <form onSubmit={submit} className="glass-card p-6">
        <h2 className="text-2xl font-bold">Health History</h2>
        <div className="mt-5 space-y-3">
          <input className="input" placeholder="Cause name" required value={form.cause_name} onChange={(e) => setForm({ ...form, cause_name: e.target.value })} />
          <input className="input" placeholder="Affected duration" required value={form.affected_duration} onChange={(e) => setForm({ ...form, affected_duration: e.target.value })} />
          <input className="input" placeholder="Diagnosed by" required value={form.diagnosed_by} onChange={(e) => setForm({ ...form, diagnosed_by: e.target.value })} />
          <textarea className="input min-h-28" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <input className="input" type="file" onChange={(e) => e.target.files?.[0] && uploadReport(e.target.files[0])} />
          {form.report_file_path ? <p className="text-xs text-emerald-600">Report uploaded successfully.</p> : null}
          <button className="btn-primary w-full">{editingId ? "Update Record" : "Save Record"}</button>
        </div>
      </form>

      <div className="space-y-4">
        {items.length === 0 ? (
          <EmptyState title="No health records yet" description="Add diagnoses, notes, and reports to create your medical timeline." />
        ) : (
          items.map((item) => (
            <div key={item.id} className="glass-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold">{item.cause_name}</h3>
                  <p className="mt-1 text-sm text-slate-500">Duration: {item.affected_duration}</p>
                  <p className="mt-1 text-sm text-slate-500">Diagnosed by: {item.diagnosed_by}</p>
                  <p className="mt-1 text-sm text-slate-500">Date added: {new Date(item.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">{item.notes || "No notes added."}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {item.report_file_path ? (
                  <a className="btn-secondary" href={`${API_BASE_URL}/uploads/${item.report_file_path}`} target="_blank" rel="noreferrer">View report</a>
                ) : null}
                <button className="btn-secondary" onClick={() => { setEditingId(item.id); setForm(item); }}>Edit</button>
                <button className="rounded-2xl bg-rose-50 px-4 py-3 font-semibold text-rose-600" onClick={() => remove(item.id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
