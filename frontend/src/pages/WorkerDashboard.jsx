/* eslint-disable react-hooks/purity */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { gradeClass } from "../utils/gradeStyle";
import api from "../api/axios";
import DashboardTopbar from "../components/DashboardTopbar";
import JobSearchInput from "../components/JobSearchInput";

export default function WorkerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/match/jobs"), api.get("/applications/mine")])
      .then(([matchRes, appsRes]) => {
        setResults(matchRes.data.results);
        setApplicationsCount(appsRes.data.total);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = results.filter((r) =>
    r.job.title.toLowerCase().includes(search.toLowerCase())
  );

  const firstName = user?.fullName?.split(" ")[0];

  if (loading)
    return (
      <p className="text-center py-20 text-muted">Loading your dashboard...</p>
    );

  return (
    <div>
      <DashboardTopbar
        title="Worker Dashboard"
        subtitle={`Good morning, ${firstName} 👋 — ${results.length} jobs match your profile`}
      />

      <div className="px-6 lg:px-8 pb-12">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon="briefcase"
            tone="text-orange bg-orange/10"
            value={results.length}
            label="Jobs Available"
          />
          <StatCard
            icon="check"
            tone="text-teal bg-teal/10"
            value={applicationsCount}
            label="Applied"
          />
          <StatCard
            icon="calendar"
            tone="text-blue-400 bg-blue-400/10"
            value="—"
            label="Interview Scheduled"
            soon
          />
          <StatCard
            icon="bookmark"
            tone="text-purple-400 bg-purple-400/10"
            value="—"
            label="Saved Jobs"
            soon
          />
        </div>

        {/* Search */}
        <div className="card !p-5 mb-8">
          <p className="font-semibold text-sm mb-3 flex items-center gap-2">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-orange"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            Find Your Next Opportunity
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <JobSearchInput
              value={search}
              onChange={setSearch}
              onSelect={(job) => navigate(`/jobs/${job._id}`)}
            />
            <button className="btn-primary flex items-center gap-2 justify-center whitespace-nowrap">
              Search
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>

        {/* Job list */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-display font-bold">Available Jobs</h2>
          <span className="text-xs text-label">
            Showing {filtered.length} of {results.length} jobs
          </span>
        </div>

        {filtered.length === 0 ? (
          <p className="text-muted text-sm">
            No matches yet — try broadening your profile skills or location.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => (
              <JobRow key={r.job._id} result={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, tone, value, label, soon }) {
  const icons = {
    briefcase: (
      <>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
      </>
    ),
    check: (
      <>
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <path d="M9 15l2 2 4-4" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </>
    ),
    bookmark: <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />,
  };
  return (
    <div className="card !p-4 flex items-center gap-3">
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tone}`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          {icons[icon]}
        </svg>
      </div>
      <div className="min-w-0">
        <p className="font-display font-extrabold text-xl leading-none">
          {value}
          {soon && (
            <span className="text-[9px] font-body font-normal text-label ml-1.5 align-middle">
              soon
            </span>
          )}
        </p>
        <p className="text-xs text-label mt-1 truncate">{label}</p>
      </div>
    </div>
  );
}

function JobRow({ result }) {
  const { job, matchGrade } = result;
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState("");

  const handleApply = async () => {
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

  return (
    <div
      className={`ticket-card ${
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
                <span className="text-[10px] bg-orange/15 text-orange px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                  ⭐ Featured
                </span>
              )}
              <span
                className={`grade-stamp !w-8 !h-8 !text-xs ${gradeClass(
                  matchGrade
                )}`}
              >
                {matchGrade}
              </span>
            </div>
            <p className="text-xs text-muted mt-0.5 capitalize">
              {job.category}
            </p>

            <div className="flex flex-wrap gap-1.5 mt-2">
              <Tag>{job.jobType}</Tag>
              <Tag>📍 {job.county}</Tag>
              {(job.skillsRequired || []).slice(0, 2).map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>

            <p className="text-xs text-label mt-2">
              {daysAgo === 0 ? "Today" : `${daysAgo}d ago`} ·{" "}
              {job.applicationCount} applicants
              {job.deadline &&
                ` · ${Math.max(
                  0,
                  Math.ceil((new Date(job.deadline) - Date.now()) / 86400000)
                )} days left`}
            </p>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0">
          {(job.salaryMin || job.salaryMax) && (
            <p className="font-mono text-sm font-semibold text-teal whitespace-nowrap">
              PKR {job.salaryMin?.toLocaleString()}/mo
            </p>
          )}
          <div className="flex items-center gap-2">
            <button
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
            {applied ? (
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
            )}
          </div>
        </div>
      </div>
      {error && <p className="text-xs text-brick mt-2">{error}</p>}
    </div>
  );
}

function Tag({ children }) {
  return (
    <span className="text-[11px] bg-white/5 text-muted px-2 py-0.5 rounded-md">
      {children}
    </span>
  );
}
