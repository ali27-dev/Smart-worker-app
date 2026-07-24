import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import DashboardTopbar from "../components/DashboardTopbar";

const CATEGORIES = [
  "construction",
  "cleaning",
  "driving & delivery",
  "technology",
  "hospitality",
  "security",
  "agriculture",
  "healthcare",
  "other",
];
const JOB_TYPES = ["full-time", "part-time", "contract", "freelance"];
const WORK_MODES = ["on-site", "remote", "hybrid"];
const EXP_LEVELS = ["entry", "junior", "mid", "senior", "any"];

export default function EditJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${jobId}`).then(({ data }) => {
      const j = data.job;
      setForm({
        ...j,
        skillsRequired: (j.skillsRequired || []).join(", "),
        deadline: j.deadline ? j.deadline.slice(0, 10) : "",
      });
    });
  }, [jobId]);

  if (!form)
    return <p className="text-center py-20 text-muted">Loading job...</p>;

  const update = (field) => (e) => {
    const val =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [field]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setLoading(true);
    try {
      const payload = {
        ...form,
        skillsRequired: form.skillsRequired
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
        vacancies: Number(form.vacancies),
      };
      await api.put(`/jobs/${jobId}`, payload);
      navigate("/dashboard/employer");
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

  return (
    <div>
      <DashboardTopbar title="Edit Job" subtitle={form.title} />

      <div className="px-6 lg:px-8 pb-12 max-w-2xl">
        <form onSubmit={handleSubmit} className="card space-y-5">
          {errors.length > 0 && (
            <ul className="bg-brick-light border border-brick/30 text-brick text-sm rounded-lg p-3 space-y-1">
              {errors.map((err, i) => (
                <li key={i}>• {err}</li>
              ))}
            </ul>
          )}

          <div>
            <label>Job Title</label>
            <input
              value={form.title}
              onChange={update("title")}
              className="mt-2"
              required
            />
          </div>

          <div>
            <label>Category</label>
            <select
              value={form.category}
              onChange={update("category")}
              className="mt-2"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={update("description")}
              className="mt-2 h-28"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label>Job Type</label>
              <select
                value={form.jobType}
                onChange={update("jobType")}
                className="mt-2"
              >
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Work Mode</label>
              <select
                value={form.workMode}
                onChange={update("workMode")}
                className="mt-2"
              >
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Experience</label>
              <select
                value={form.experienceLevel}
                onChange={update("experienceLevel")}
                className="mt-2"
              >
                {EXP_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label>Skills Required</label>
            <input
              value={form.skillsRequired}
              onChange={update("skillsRequired")}
              className="mt-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label>Country</label>
              <input
                value={form.county}
                onChange={update("county")}
                className="mt-2"
              />
            </div>
            <div>
              <label>Town</label>
              <input
                value={form.town}
                onChange={update("town")}
                className="mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label>Salary Min</label>
              <input
                type="number"
                value={form.salaryMin || ""}
                onChange={update("salaryMin")}
                className="mt-2"
              />
            </div>
            <div>
              <label>Salary Max</label>
              <input
                type="number"
                value={form.salaryMax || ""}
                onChange={update("salaryMax")}
                className="mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label>Vacancies</label>
              <input
                type="number"
                min="1"
                value={form.vacancies}
                onChange={update("vacancies")}
                className="mt-2"
              />
            </div>
            <div>
              <label>Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={update("deadline")}
                className="mt-2"
              />
            </div>
          </div>

          <button disabled={loading} className="btn-primary w-full">
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
