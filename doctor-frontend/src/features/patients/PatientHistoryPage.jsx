import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../lib/api";
import api from "../../lib/api";

export default function PatientHistoryPage() {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    api.get("/api/health-history/all").then(({ data }) => setRecords(data.data));
  }, []);

  return (
    <div className="space-y-4">
      {records.map((item) => (
        <div key={item.id} className="glass-card">
          <h3 className="text-xl font-bold">{item.cause_name}</h3>
          <p className="text-sm text-slate-500">{item.affected_duration} • Diagnosed by {item.diagnosed_by}</p>
          <p className="mt-3 text-sm text-slate-600">{item.notes || "No notes added."}</p>
          {item.report_file_path ? <a className="mt-4 inline-flex rounded-2xl border border-slate-200 px-4 py-2 font-semibold" href={`${API_BASE_URL}/uploads/${item.report_file_path}`} target="_blank" rel="noreferrer">View report</a> : null}
        </div>
      ))}
    </div>
  );
}
