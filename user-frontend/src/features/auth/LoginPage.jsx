import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form);
      if (user.role !== "user") throw new Error("Please use the user portal account.");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[1.2fr_0.9fr]">
        <div className="glass-card hidden p-10 lg:block">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-600">MediMate</p>
          <h1 className="mt-4 text-5xl font-extrabold leading-tight text-slate-900">
            A focused medicine reminder app built around daily clarity.
          </h1>
          <p className="mt-5 max-w-xl text-slate-600">
            Track medicines, get fullscreen dose alerts, save health history, and use an AI assistant with safe guidance.
          </p>
        </div>
        <form onSubmit={onSubmit} className="glass-card w-full p-8">
          <h2 className="text-3xl font-bold text-slate-900">User Login</h2>
          <p className="mt-2 text-sm text-slate-500">Use the seeded account or your registered profile.</p>
          <div className="mt-6 space-y-4">
            <input className="input" placeholder="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="input" placeholder="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
            <button className="btn-primary w-full" disabled={loading}>{loading ? "Signing in..." : "Login"}</button>
          </div>
          <p className="mt-5 text-sm text-slate-500">
            New here? <Link className="font-semibold text-blue-600" to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
