import { useEffect, useState } from "react";
import api from "../../lib/api";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function RecordsPage() {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    api.get("/api/admin/health-history").then(({ data }) => setRecords(data.data));
  }, []);

  return (
    <div className="space-y-4">
      {records.map((record) => (
        <div key={record.id} className="glass-card">
          <h3 className="text-xl font-bold">{record.cause_name}</h3>
          <p className="mt-1 text-sm text-slate-500">{record.affected_duration} • Diagnosed by {record.diagnosed_by}</p>
          <p className="mt-3 text-sm text-slate-600">{record.notes || "No notes added."}</p>
          {record.report_file_path ? (
            <a
              className="mt-4 inline-flex rounded-2xl border border-slate-200 px-4 py-2 font-semibold"
              href={`${API_BASE_URL}/uploads/${record.report_file_path}`}
              target="_blank"
              rel="noreferrer"
            >
              View uploaded report
            </a>
          ) : null}
        </div>
      ))}
    </div>
  );
}
