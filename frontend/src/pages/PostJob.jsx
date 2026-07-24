import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

const initial = {
  title: "",
  category: "other",
  description: "",
  requirements: "",
  benefits: "",
  jobType: "full-time",
  workMode: "on-site",
  experienceLevel: "any",
  skillsRequired: "",
  county: "",
  town: "",
  salaryMin: "",
  salaryMax: "",
  salaryNegotiable: false,
  vacancies: 1,
  deadline: "",
};

export default function PostJob() {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
      const { data } = await api.post("/jobs", payload);
      navigate(`/jobs/${data.job._id}`);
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
      <DashboardTopbar
        title="Post a Job"
        subtitle="Fill in the details — it'll go live immediately unless saved as a draft."
      />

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
              placeholder="e.g. Delivery Driver"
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
              placeholder="Describe the role, day-to-day tasks, and what you're looking for (min 30 characters)"
              value={form.description}
              onChange={update("description")}
              className="mt-2 h-28"
              required
            />
          </div>

          <div>
            <label>
              Requirements{" "}
              <span className="text-label normal-case font-normal">
                (optional)
              </span>
            </label>
            <textarea
              value={form.requirements}
              onChange={update("requirements")}
              className="mt-2 h-20"
            />
          </div>

          <div>
            <label>
              Benefits{" "}
              <span className="text-label normal-case font-normal">
                (optional)
              </span>
            </label>
            <textarea
              value={form.benefits}
              onChange={update("benefits")}
              className="mt-2 h-20"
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
              placeholder="Comma separated, e.g. Driving, Navigation"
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
              <label>Salary Min in PKR</label>
              <input
                type="number"
                value={form.salaryMin}
                onChange={update("salaryMin")}
                className="mt-2"
              />
            </div>
            <div>
              <label>Salary Max in PKR</label>
              <input
                type="number"
                value={form.salaryMax}
                onChange={update("salaryMax")}
                className="mt-2"
              />
            </div>
          </div>
          <p className="text-xs text-label -mt-3">
            Salary will display in your company's local currency automatically.
          </p>

          <label className="flex items-center gap-2 text-sm text-muted normal-case font-normal">
            <input
              type="checkbox"
              checked={form.salaryNegotiable}
              onChange={update("salaryNegotiable")}
              className="w-4 h-auto"
            />
            Salary negotiable
          </label>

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
              <label>Application Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={update("deadline")}
                className="mt-2  [&::-webkit-calendar-picker-indicator]:invert
           [&::-webkit-calendar-picker-indicator]:hover:cursor-pointer"
              />
            </div>
          </div>

          <button disabled={loading} className="btn-primary w-full">
            {loading ? "Posting..." : "Post Job"}
          </button>
        </form>
      </div>
    </div>
  );
}
