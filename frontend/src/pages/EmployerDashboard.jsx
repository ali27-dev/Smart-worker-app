import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import DashboardTopbar from "../components/DashboardTopbar";
import { useAuth } from "../context/AuthContext";
import { formatMoney } from "../utils/currency";

const STATUS_STYLES = {
  active: "bg-teal/15 text-teal",
  draft: "bg-white/10 text-muted",
  paused: "bg-orange/15 text-orange",
  closed: "bg-brick/15 text-brick",
  expired: "bg-brick/15 text-brick",
};

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");

  const getUserId = () => JSON.parse(localStorage.getItem("user") || "{}")._id;

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.get("/jobs", { params: { employerId: getUserId(), status: "" } }),
      api.get("/jobs/stats/mine"),
    ])
      .then(([jobsRes, statsRes]) => {
        setJobs(jobsRes.data.jobs);
        setStats(statsRes.data.stats);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (jobId, newStatus) => {
    setActionError("");
    try {
      await api.put(`/jobs/${jobId}`, { status: newStatus });
      loadData();
    } catch (err) {
      setActionError(err.response?.data?.error || "Could not update job.");
    }
  };

  const handleClose = async (jobId) => {
    if (!confirm("Close this job? This cannot be undone.")) return;
    setActionError("");
    try {
      await api.delete(`/jobs/${jobId}`);
      loadData();
    } catch (err) {
      setActionError(err.response?.data?.error || "Could not close job.");
    }
  };

  if (loading)
    return (
      <p className="text-center py-20 text-muted">Loading your dashboard...</p>
    );

  const firstName = user?.fullName?.split(" ")[0];

  return (
    <div>
      <DashboardTopbar
        title="Employer Dashboard"
        subtitle={`Good morning, ${firstName} 👋 — ${
          stats?.active ?? 0
        } active job${stats?.active === 1 ? "" : "s"} right now`}
      />

      <div className="px-6 lg:px-8 pb-12">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon="briefcase"
            tone="text-orange bg-orange/10"
            value={stats?.total ?? 0}
            label="Total Jobs"
          />
          <StatCard
            icon="check"
            tone="text-teal bg-teal/10"
            value={stats?.active ?? 0}
            label="Active"
          />
          <StatCard
            icon="eye"
            tone="text-blue-400 bg-blue-400/10"
            value={stats?.totalViews ?? 0}
            label="Total Views"
          />
          <StatCard
            icon="users"
            tone="text-purple-400 bg-purple-400/10"
            value={stats?.totalApps ?? 0}
            label="Applications"
          />
        </div>

        {/* Header row */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-display font-bold">Your Jobs</h2>
          <Link
            to="/jobs/new"
            className="btn-primary flex items-center gap-2 !py-2 !px-4 text-sm"
          >
            + Post a Job
          </Link>
        </div>

        {actionError && (
          <p className="bg-brick-light border border-brick/30 text-brick text-sm rounded-lg p-3 mb-4">
            {actionError}
          </p>
        )}

        {jobs.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-muted mb-4">You haven't posted any jobs yet.</p>
            <Link to="/jobs/new" className="btn-primary inline-block">
              Post Your First Job
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job._id}
                className={`ticket-card status-${
                  job.status === "active"
                    ? "active"
                    : job.status === "closed"
                    ? "closed"
                    : "pending"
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
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${
                            STATUS_STYLES[job.status]
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-0.5 capitalize">
                        {job.category} · {job.county || "Remote"}
                      </p>
                      {(job.salaryMin || job.salaryMax) && (
                        <p className="font-mono text-xs text-teal mt-1">
                          {formatMoney(job.salaryMin, job.currency)}
                          {job.salaryMax
                            ? `–${formatMoney(job.salaryMax, job.currency)}`
                            : ""}
                          /mo
                        </p>
                      )}
                      <p className="text-xs text-label mt-1.5">
                        👁 {job.views} views · 📄 {job.applicationCount}{" "}
                        applications
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Link
                      to={`/jobs/${job._id}/applicants`}
                      className="btn-ghost !py-1.5 !px-3 text-xs whitespace-nowrap"
                    >
                      Applicants
                    </Link>
                    <Link
                      to={`/jobs/${job._id}/candidates`}
                      className="text-xs bg-orange/10 text-orange border border-orange/25 px-3 py-1.5 rounded-lg font-medium hover:bg-orange/15 whitespace-nowrap"
                    >
                      Find Candidates
                    </Link>
                    <Link
                      to={`/jobs/${job._id}/edit`}
                      className="btn-ghost !py-1.5 !px-3 text-xs whitespace-nowrap"
                    >
                      Edit
                    </Link>

                    {job.status === "active" && (
                      <button
                        onClick={() => handleStatusChange(job._id, "paused")}
                        className="text-xs bg-orange/10 text-orange px-3 py-1.5 rounded-lg font-medium hover:bg-orange/15 whitespace-nowrap"
                      >
                        Pause
                      </button>
                    )}
                    {job.status === "paused" && (
                      <button
                        onClick={() => handleStatusChange(job._id, "active")}
                        className="text-xs bg-teal/10 text-teal px-3 py-1.5 rounded-lg font-medium hover:bg-teal/15 whitespace-nowrap"
                      >
                        Reactivate
                      </button>
                    )}
                    {job.status !== "closed" && (
                      <button
                        onClick={() => handleClose(job._id)}
                        className="text-xs bg-brick/10 text-brick px-3 py-1.5 rounded-lg font-medium hover:bg-brick/15 whitespace-nowrap"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, tone, value, label }) {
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
    eye: (
      <>
        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    users: (
      <>
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </>
    ),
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
        </p>
        <p className="text-xs text-label mt-1 truncate">{label}</p>
      </div>
    </div>
  );
}
