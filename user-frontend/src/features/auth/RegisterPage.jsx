import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const initialState = {
  name: "",
  email: "",
  password: "",
  age: "",
  gender: "",
  phone: ""
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }
    setLoading(true);
    setError("");
    try {
      await register({ ...form, age: Number(form.age) || null });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <form onSubmit={handleSubmit} className="glass-card w-full max-w-2xl p-8">
        <h2 className="text-3xl font-bold text-slate-900">Create User Account</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <input className="input" placeholder="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" type="password" placeholder="Password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input className="input" type="number" placeholder="Age" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          <input className="input" placeholder="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} />
          <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}
        <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Creating account..." : "Register"}</button>
        <p className="mt-5 text-sm text-slate-500">
          Already have an account? <Link className="font-semibold text-blue-600" to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
