import { useEffect, useState } from "react";
import api from "../../lib/api";

const formatTimes = (value) => {
  if (!Array.isArray(value)) return "";
  return value.join(", ");
};

export default function RemindersPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get("/api/admin/medicines").then(({ data }) => setItems(data.data));
  }, []);

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.id} className="glass-card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold">{item.medicine_name}</h3>
              <p className="mt-1 text-sm text-slate-500">
                {item.user?.name || "Unknown user"} - {item.dose_amount}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Times: {formatTimes(item.time_of_day)} - {item.meal_timing.replace("_", " ")}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Repeat: {item.repeat_type.replace("_", " ")} {item.custom_days ? `(${item.custom_days})` : ""}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
              {item.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
