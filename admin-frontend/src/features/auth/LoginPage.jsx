import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(form);
      if (user.role !== "admin") throw new Error("Please use an admin account.");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form className="glass-card w-full max-w-lg" onSubmit={submit}>
        <h2 className="text-3xl font-bold">Admin Login</h2>
        <div className="mt-6 space-y-4">
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <button className="w-full rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white">Login</button>
        </div>
      </form>
    </div>
  );
}
