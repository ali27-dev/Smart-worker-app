// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const initialState = {
  fullName: "",
  email: "",
  password: "",
  role: "worker",
  phone: "",
  country: "",
  skills: "",
  companyName: "",
  industry: "",
  websiteUrl: "",
};

export default function Register() {
  const [form, setForm] = useState(initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (field) => (e) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setLoading(true);

    const payload = {
      ...form,
      skills: form.skills
        ? form.skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    };

    try {
      const data = await register(payload);
      navigate(data.redirectTo, { replace: true });
    } catch (err) {
      const res = err.response?.data;
      setErrors(res?.errors || [res?.error || "Something went wrong."]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glow-bg min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-16">
      <div className="card w-full max-w-lg">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <span className="w-2.5 h-2.5 rounded-full bg-orange" />
          <span className="font-display font-extrabold text-lg text-text">
            Smart Worker
          </span>
        </Link>

        <h1 className="text-3xl mb-1">
          Create your <span className="text-orange">account.</span>
        </h1>
        <p className="text-sm text-muted mb-8">
          Find work or find workers — takes less than a minute.
        </p>

        {errors.length > 0 && (
          <ul className="bg-brick-light border border-brick/30 text-brick text-sm rounded-lg p-3 mb-5 space-y-1">
            {errors.map((err, i) => (
              <li key={i}>• {err}</li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-surface-input border border-border rounded-xl">
            {["worker", "employer"].map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setForm({ ...form, role: r })}
                className={`py-2.5 rounded-lg font-semibold capitalize text-sm transition-all ${
                  form.role === r
                    ? "bg-orange text-white shadow-lg shadow-orange/20"
                    : "text-muted hover:text-text"
                }`}
              >
                I'm a {r}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="fullName">Full Name</label>
            <div className="relative mt-2">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-label"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-1a8 8 0 0116 0v1" />
              </svg>
              <input
                id="fullName"
                placeholder="Hamad Iqbal"
                value={form.fullName}
                onChange={update("fullName")}
                className="pl-11"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="email">Email Address</label>
            <div className="relative mt-2">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-label"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M3 6h18v12H3z" />
                <path d="M3 6l9 7 9-7" />
              </svg>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={update("email")}
                className="pl-11"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="password">Password</label>
            <div className="relative mt-2">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-label"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 018 0v3" />
              </svg>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="8+ chars, 1 uppercase, 1 number"
                value={form.password}
                onChange={update("password")}
                className="pl-11 pr-11"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-label hover:text-muted"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="phone">Phone Num</label>
              <input
                id="phone"
                placeholder="+92 300 000 000 0"
                value={form.phone}
                onChange={update("phone")}
                className="mt-2"
              />
            </div>
            <div>
              <label htmlFor="country">Country</label>
              <input
                id="country"
                placeholder="Pakistan"
                value={form.country}
                onChange={update("country")}
                className="mt-2"
              />
            </div>
          </div>

          {form.role === "worker" && (
            <div>
              <label htmlFor="skills">Skills</label>
              <input
                id="skills"
                placeholder="Welding, Safety, Forklift"
                value={form.skills}
                onChange={update("skills")}
                className="mt-2"
              />
            </div>
          )}

          {form.role === "employer" && (
            <>
              <div>
                <label htmlFor="companyName">Company Name</label>
                <input
                  id="companyName"
                  placeholder="BuildRight Ltd"
                  value={form.companyName}
                  onChange={update("companyName")}
                  className="mt-2"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="industry">Industry (optional)</label>
                  <input
                    id="industry"
                    placeholder="Construction"
                    value={form.industry}
                    onChange={update("industry")}
                    className="mt-2"
                  />
                </div>
                <div>
                  <label htmlFor="websiteUrl">Website (optional)</label>
                  <input
                    id="websiteUrl"
                    placeholder="buildright.co.ke"
                    value={form.websiteUrl}
                    onChange={update("websiteUrl")}
                    className="mt-2"
                  />
                </div>
              </div>
            </>
          )}

          <button
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? "Creating account..." : "Create Account"}
            {!loading && (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-muted mt-6">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
