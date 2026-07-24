import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardTopbar from "../components/DashboardTopbar";
import { COUNTRY_LIST } from "../utils/currency";

export default function EmployerProfileEdit() {
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/profile/employer").then(({ data }) => setForm(data.profile));
  }, []);

  if (!form)
    return <p className="text-center py-20 text-muted">Loading profile...</p>;

  const update = (field) => (e) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setMessage("");
    setLoading(true);
    try {
      const { data } = await api.put("/profile/employer", form);
      setMessage(data.message);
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

  const initials = form.companyName
    ?.split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div>
      <DashboardTopbar
        title="Company Profile"
        subtitle="This is what workers see when they view your jobs."
      />

      <div className="px-6 lg:px-8 pb-12 max-w-2xl">
        <div className="card">
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border">
            <div className="w-16 h-16 rounded-2xl bg-orange text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0">
              {initials || "CO"}
            </div>
            <div>
              <p className="font-semibold text-text">
                {form.companyName || "Your Company"}
              </p>
              <p className="text-sm text-muted">
                {form.industry || "Industry not set"}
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
              <label>Company Name</label>
              <input
                value={form.companyName || ""}
                onChange={update("companyName")}
                className="mt-2"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label>Industry</label>
                <input
                  value={form.industry || ""}
                  onChange={update("industry")}
                  className="mt-2"
                />
              </div>
              <div>
                <label>Website</label>
                <input
                  value={form.websiteUrl || ""}
                  onChange={update("websiteUrl")}
                  className="mt-2"
                  placeholder="company.com"
                />
              </div>
            </div>

            <div>
              <label>Description</label>
              <textarea
                value={form.description || ""}
                onChange={update("description")}
                className="mt-2 h-24"
                placeholder="Tell workers about your company..."
              />
            </div>

            <div>
              <label>Country</label>
              <select
                value={form.country || "Pakistan"}
                onChange={update("country")}
                className="mt-2"
              >
                {COUNTRY_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <p className="text-xs text-label mt-1.5">
                Jobs you post will be priced in this country's currency.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label>Country</label>
                <input
                  value={form.county || ""}
                  onChange={update("country")}
                  className="mt-2"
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

            <button disabled={loading} className="btn-primary w-full">
              {loading ? "Saving..." : "Save Company Profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
