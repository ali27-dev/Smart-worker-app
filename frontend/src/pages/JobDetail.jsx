import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatMoney } from "../utils/currency";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [coverNote, setCoverNote] = useState("");
  const [applyState, setApplyState] = useState({
    loading: false,
    message: "",
    error: "",
  });

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => setJob(data.job));
  }, [id]);

  const handleApply = async () => {
    setApplyState({ loading: true, message: "", error: "" });
    try {
      const { data } = await api.post(`/applications/jobs/${id}/apply`, {
        coverNote,
      });
      setApplyState({ loading: false, message: data.message, error: "" });
    } catch (err) {
      setApplyState({
        loading: false,
        message: "",
        error: err.response?.data?.error || "Could not apply.",
      });
    }
  };

  if (!job)
    return <p className="text-center py-20 text-muted">Loading job...</p>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/jobs"
        className="text-sm text-muted hover:text-orange inline-flex items-center gap-1 mb-6"
      >
        ← Back to jobs
      </Link>

      <div className="card">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-2xl">{job.title}</h1>
              {job.isFeatured && (
                <span className="text-[10px] bg-orange/15 text-orange px-2 py-0.5 rounded-full font-semibold">
                  ⭐ Featured
                </span>
              )}
            </div>
            <p className="text-sm text-muted capitalize">
              {job.category} · {job.jobType} · {job.workMode}
            </p>
          </div>
          {(job.salaryMin || job.salaryMax) && (
            <p className="font-mono text-lg font-semibold text-teal whitespace-nowrap">
              {formatMoney(job.salaryMin, job.currency)} |
              {job.salaryMax
                ? ` ${formatMoney(job.salaryMax, job.currency)}`
                : ""}
              /mo
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-4">
          <span className="text-xs bg-white/5 text-muted px-2.5 py-1 rounded-md">
            📍 {job.county || "Remote"}, {job.town}
          </span>
          <span className="text-xs bg-white/5 text-muted px-2.5 py-1 rounded-md">
            {job.vacancies} vacancies
          </span>
          {job.deadline && (
            <span className="text-xs bg-white/5 text-muted px-2.5 py-1 rounded-md">
              Deadline {new Date(job.deadline).toLocaleDateString()}
            </span>
          )}
        </div>

        <div className="border-t border-border mt-6 pt-6">
          <h3 className="text-base font-display font-bold mb-2">Description</h3>
          <p className="text-sm text-muted whitespace-pre-line leading-relaxed">
            {job.description}
          </p>
        </div>

        {job.requirements && (
          <div className="mt-6">
            <h3 className="text-base font-display font-bold mb-2">
              Requirements
            </h3>
            <p className="text-sm text-muted whitespace-pre-line leading-relaxed">
              {job.requirements}
            </p>
          </div>
        )}

        {job.benefits && (
          <div className="mt-6">
            <h3 className="text-base font-display font-bold mb-2">Benefits</h3>
            <p className="text-sm text-muted whitespace-pre-line leading-relaxed">
              {job.benefits}
            </p>
          </div>
        )}

        {job.skillsRequired?.length > 0 && (
          <div className="mt-6">
            <h3 className="text-base font-display font-bold mb-2">
              Skills required
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {job.skillsRequired.map((s) => (
                <span
                  key={s}
                  className="text-xs bg-white/5 text-muted px-2.5 py-1 rounded-md"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {user?.role === "worker" && (
          <div className="mt-8 pt-6 border-t border-border">
            {applyState.message ? (
              <p className="bg-teal/10 border border-teal/30 text-teal text-sm rounded-lg p-3">
                {applyState.message}
              </p>
            ) : (
              <>
                <textarea
                  placeholder="Add a short cover note (optional)"
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  className="h-24 mb-3"
                />
                {applyState.error && (
                  <p className="text-brick text-sm mb-3">{applyState.error}</p>
                )}
                <button
                  onClick={handleApply}
                  disabled={applyState.loading}
                  className="btn-primary"
                >
                  {applyState.loading ? "Applying..." : "Apply Now →"}
                </button>
              </>
            )}
          </div>
        )}

        {!user && (
          <div className="mt-8 pt-6 border-t border-border text-center">
            <p className="text-sm text-muted mb-3">
              Log in as a worker to apply for this job.
            </p>
            <Link to="/login" className="btn-primary inline-block">
              Log In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
