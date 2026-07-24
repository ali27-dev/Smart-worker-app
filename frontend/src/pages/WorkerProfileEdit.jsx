import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardTopbar from "../components/DashboardTopbar";
import { useAuth } from "../context/AuthContext";

const EDUCATION_LEVELS = [
  "none",
  "primary",
  "secondary",
  "certificate",
  "diploma",
  "degree",
  "masters",
  "phd",
];
const JOB_TYPE_PREFS = [
  "any",
  "full-time",
  "part-time",
  "contract",
  "freelance",
];

export default function WorkerProfileEdit() {
  const { user } = useAuth();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get("/profile/worker"),
      api.get("/match/profile-score"),
    ]).then(([profileRes, scoreRes]) => {
      const p = profileRes.data.profile;
      setForm({
        ...p,
        skills: (p.skills || []).join(", "),
        expectedSalary: p.expectedSalary ?? "",
      });
      setScore(scoreRes.data);
    });
  }, []);

  if (!form)
    return <p className="text-center py-20 text-muted">Loading profile...</p>;

  const update = (field) => (e) => {
    const val =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [field]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setMessage("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        skills: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        experienceYears: Number(form.experienceYears || 0),
        expectedSalary: form.expectedSalary
          ? Number(form.expectedSalary)
          : null,
      };
      const { data } = await api.put("/profile/worker", payload);
      setMessage(data.message);
      const scoreRes = await api.get("/match/profile-score");
      setScore(scoreRes.data);
    } catch (err) {
      setErrors(
        err.response?.data?.errors || [
          err.response?.data?.error || "Something went wrong.",
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.fullName
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div>
      <DashboardTopbar
        title="My Profile"
        subtitle="Keep this updated — it drives your job matches."
      />

      <div className="px-6 lg:px-8 pb-12 max-w-2xl">
        {/* Profile completeness */}
        {score && (
          <div className="card !p-5 mb-6 flex items-center gap-4">
            <div className="relative w-14 h-14 shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="text-white/10"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray={`${score.profileScore * 0.974} 100`}
                  strokeLinecap="round"
                  className="text-orange"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-text">
                {score.profileScore}%
              </span>
            </div>
            <div>
              <p className="font-semibold text-sm text-text">
                {score.profileGrade} profile
              </p>
              <p className="text-xs text-muted mt-0.5">
                {score.impactOnMatching}
              </p>
            </div>
          </div>
        )}

        <div className="card">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border">
            <div className="w-16 h-16 rounded-2xl bg-orange text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <p className="font-semibold text-text">{user?.fullName}</p>
              <p className="text-sm text-muted">
                {form.headline || "No headline set yet"}
              </p>
            </div>
          </div>

          {message && (
            <p className="bg-teal/10 border border-teal/30 text-teal text-sm rounded-lg p-3 mb-5">
              {message}
            </p>
          )}
          {errors.length > 0 && (
            <ul className="bg-brick-light border border-brick/30 text-brick text-sm rounded-lg p-3 mb-5 space-y-1">
              {errors.map((err, i) => (
                <li key={i}>• {err}</li>
              ))}
            </ul>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label>Headline</label>
              <input
                placeholder="e.g. Experienced Freelancer"
                value={form.headline || ""}
                onChange={update("headline")}
                className="mt-2"
              />
            </div>

            <div>
              <label>Bio</label>
              <textarea
                placeholder="Tell employers a bit about yourself"
                value={form.bio || ""}
                onChange={update("bio")}
                className="mt-2 h-24"
              />
            </div>

            <div>
              <label>Skills</label>
              <input
                placeholder="Comma separated, e.g. Welding, Safety, Forklift"
                value={form.skills}
                onChange={update("skills")}
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label>Years of Experience</label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={form.experienceYears || ""}
                  onChange={update("experienceYears")}
                  className="mt-2"
                />
              </div>
              <div>
                <label>Education Level</label>
                <select
                  value={form.educationLevel || ""}
                  onChange={update("educationLevel")}
                  className="mt-2"
                >
                  <option value="">Select level</option>
                  {EDUCATION_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label>Country</label>
                <input
                  value={form.county || ""}
                  onChange={update("county")}
                  className="mt-2"
                  placeholder="Pakistan"
                />
              </div>
              <div>
                <label>Town</label>
                <input
                  value={form.town || ""}
                  onChange={update("town")}
                  className="mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label>Preferred Job Type</label>
                <select
                  value={form.preferredJobType || "any"}
                  onChange={update("preferredJobType")}
                  className="mt-2"
                >
                  {JOB_TYPE_PREFS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Expected Salary</label>
                <input
                  type="number"
                  placeholder="Monthly amount in PKR"
                  value={form.expectedSalary}
                  onChange={update("expectedSalary")}
                  className="mt-2"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-muted normal-case font-normal">
              <input
                type="checkbox"
                checked={form.isAvailable ?? true}
                onChange={update("isAvailable")}
                className="w-4 h-auto"
              />
              Available for work
            </label>

            <button disabled={loading} className="btn-primary w-full">
              {loading ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
