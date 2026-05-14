import { useEffect, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import LoadingState from "../../components/common/LoadingState";
import api from "../../lib/api";

export default function ExercisePage() {
  const [loading, setLoading] = useState(true);
  const [payload, setPayload] = useState({ items: [], warning: "" });

  useEffect(() => {
    api.get("/api/exercises/recommended").then(({ data }) => {
      setPayload(data.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingState label="Loading exercise recommendations..." />;
  if (!payload.items.length) return <EmptyState title="No recommendations yet" description="Add health history records first so the system can suggest exercises." />;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{payload.warning}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        {payload.items.map((item) => (
          <div key={item.id} className="glass-card p-5">
            <h3 className="text-xl font-bold">{item.exercise_title}</h3>
            <p className="mt-2 text-sm text-slate-600">{item.description}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-slate-500">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">{item.duration}</span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">{item.difficulty_level}</span>
            </div>
            <p className="mt-4 text-sm text-slate-500">{item.best_practices}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
