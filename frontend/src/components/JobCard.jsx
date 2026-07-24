import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { gradeClass } from "../utils/gradeStyle";
import { formatMoney } from "../utils/currency";

export default function JobCard({
  job,
  matchScore,
  matchGrade,
  showApply = true,
}) {
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState("");

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    setError("");
    try {
      await api.post(`/applications/jobs/${job._id}/apply`, {});
      setApplied(true);
    } catch (err) {
      setError(err.response?.data?.error || "Could not apply.");
    } finally {
      setApplying(false);
    }
  };

  const daysAgo = Math.floor((Date.now() - new Date(job.createdAt)) / 86400000);
  const daysLeft = job.deadline
    ? Math.max(0, Math.ceil((new Date(job.deadline) - Date.now()) / 86400000))
    : null;

  return (
    <Link
      to={`/jobs/${job._id}`}
      className={`ticket-card block ${
        job.isFeatured ? "status-pending" : "status-active"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0 font-display font-bold text-sm text-muted">
            {job.category?.[0]?.toUpperCase()}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-text">{job.title}</h3>
              {job.isFeatured && (
                <span className="text-[10px] bg-orange/15 text-orange px-2 py-0.5 rounded-full font-semibold">
                  ⭐ Featured
                </span>
              )}
              {matchGrade && (
                <span
                  className={`grade-stamp !w-8 !h-8 !text-xs ${gradeClass(
                    matchGrade
                  )}`}
                >
                  {matchGrade}
                </span>
              )}
            </div>

            <p className="text-xs text-muted mt-0.5 capitalize">
              {job.category}
            </p>

            <div className="flex flex-wrap gap-1.5 mt-2">
              <Tag>{job.jobType}</Tag>
              <Tag>📍 {job.county || "Remote"}</Tag>
              {(job.skillsRequired || []).slice(0, 3).map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>

            <p className="text-xs text-label mt-2">
              {daysAgo === 0 ? "Today" : `${daysAgo}d ago`} ·{" "}
              {job.applicationCount} applicants
              {daysLeft !== null && ` · ${daysLeft} days left`}
            </p>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0">
          {(job.salaryMin || job.salaryMax) && (
            <p className="font-mono text-sm font-semibold text-teal whitespace-nowrap">
              {formatMoney(job.salaryMin, job.currency)} |
              {job.salaryMax
                ? ` ${formatMoney(job.salaryMax, job.currency)}`
                : ""}
              /mo
            </p>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => e.preventDefault()}
              className="text-muted hover:text-brick transition-colors"
              aria-label="Save job"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 000-7.6z" />
              </svg>
            </button>

            {showApply &&
              (applied ? (
                <span className="text-xs bg-teal/15 text-teal px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap">
                  ✓ Applied
                </span>
              ) : (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="btn-primary !py-1.5 !px-3 text-xs whitespace-nowrap"
                >
                  {applying ? "Applying..." : "Apply Now →"}
                </button>
              ))}
          </div>
        </div>
      </div>
      {error && <p className="text-xs text-brick mt-2">{error}</p>}
    </Link>
  );
}

function Tag({ children }) {
  return (
    <span className="text-[11px] bg-white/5 text-muted px-2 py-0.5 rounded-md">
      {children}
    </span>
  );
}
