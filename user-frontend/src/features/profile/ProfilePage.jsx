import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();
  const [form] = useState(user);

  return (
    <div className="glass-card max-w-3xl p-6">
      <h2 className="text-2xl font-bold">Profile</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <input className="input" value={form?.name || ""} disabled />
        <input className="input" value={form?.email || ""} disabled />
        <input className="input" value={form?.age || ""} disabled />
        <input className="input" value={form?.gender || ""} disabled />
        <input className="input md:col-span-2" value={form?.phone || ""} disabled />
      </div>
      <p className="mt-4 text-sm text-slate-500">Profile editing can be extended by adding a backend update endpoint later.</p>
    </div>
  );
}
