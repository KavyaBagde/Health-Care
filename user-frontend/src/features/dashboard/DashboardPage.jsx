import { useEffect, useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import LoadingState from "../../components/common/LoadingState";
import StatCard from "../../components/common/StatCard";
import api from "../../lib/api";
import { getReminderCountForDate, getReminderTimes, isReminderScheduledForDate } from "../medicines/reminderUtils";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/api/medicines"),
      api.get("/api/health-history"),
      api.get("/api/exercises/recommended"),
      api.get("/api/chatbot/history")
    ])
      .then(([medicines, history, exercises, chatbotHistory]) => {
        const medItems = medicines.data.data;
        const historyItems = history.data.data;
        const exerciseItems = exercises.data.data.items;
        const chatItems = chatbotHistory.data.data;
        setChatHistory(chatItems);
        setStats({
          totalMedicines: medItems.length,
          activeReminders: medItems.filter((item) => item.is_active).length,
          dosesToday: getReminderCountForDate(medItems, new Date()),
          uniqueTimesToday: new Set(
            medItems
              .filter((item) => isReminderScheduledForDate(item, new Date()))
              .flatMap((item) => getReminderTimes(item))
          ).size,
          historyRecords: historyItems.length,
          recommendedExercises: exerciseItems.length,
          lastChatbotInteraction: chatItems[0]?.message || "No recent chatbot prompts"
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading your health dashboard..." />;
  if (!stats) return <EmptyState title="No dashboard data" description="Try again after adding some records." />;

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-600">Overview</p>
        <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Your reminder control center</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-500">
          Keep medicine schedules, health records, exercise guidance, and AI support in one focused place.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total medicines" value={stats.totalMedicines} hint="Current medicine plans saved" />
        <StatCard title="Active reminders" value={stats.activeReminders} hint="Reminders currently enabled" />
        <StatCard title="Today's doses" value={stats.dosesToday} hint="All reminder triggers scheduled today" />
        <StatCard title="Reminder times" value={stats.uniqueTimesToday} hint="Distinct alert moments across today" />
        <StatCard title="Health history records" value={stats.historyRecords} hint="Clinical records in your timeline" />
        <StatCard title="Recommended exercises" value={stats.recommendedExercises} hint="Rule-based routines matched to records" />
        <div className="glass-card relative min-h-[220px] overflow-hidden p-0">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 via-blue-600 to-slate-950 opacity-95" />
          <div className="relative flex h-full flex-col p-5">
            <div className="mx-auto w-full max-w-[190px] rounded-[2.25rem] border-4 border-white/40 bg-slate-950/70 p-3 shadow-2xl">
              <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-white/20" />
              <div className="space-y-2">
                <div className="rounded-2xl bg-white/10 p-2 text-[11px] text-white/90">
                  {chatHistory[0]?.message || "Help me stay consistent with my medicine routine."}
                </div>
                <div className="rounded-2xl bg-cyan-300/20 p-2 text-[10px] leading-4 text-cyan-50">
                  {chatHistory[0]?.response?.slice(0, 120) || "Hydrate, stick to your medicine times, sleep on time, and follow your care plan consistently."}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-100">AI Snapshot</p>
              <h3 className="mt-2 text-xl font-extrabold text-white">Routine support</h3>
              <p className="mt-2 text-sm text-blue-100">Latest prompt: {stats.lastChatbotInteraction}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
