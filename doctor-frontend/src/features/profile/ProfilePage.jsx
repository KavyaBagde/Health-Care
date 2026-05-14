import { useAuth } from "../../context/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <div className="glass-card max-w-3xl">
      <h2 className="text-2xl font-bold">Profile</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <input className="input" disabled value={user?.name || ""} />
        <input className="input" disabled value={user?.email || ""} />
        <input className="input" disabled value={user?.gender || ""} />
        <input className="input" disabled value={user?.phone || ""} />
      </div>
    </div>
  );
}
