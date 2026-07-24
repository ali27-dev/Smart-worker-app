import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import DashboardTopbar from "../components/DashboardTopbar";
import { formatMoney } from "../utils/currency";

const STATUS_STYLES = {
  pending: "bg-white/10 text-muted",
  reviewed: "bg-blue-400/15 text-blue-400",
  shortlisted: "bg-orange/15 text-orange",
  hired: "bg-teal/15 text-teal",
  rejected: "bg-brick/15 text-brick",
  withdrawn: "bg-white/5 text-label",
};

const STATUS_TICKET = {
  pending: "status-pending",
  reviewed: "status-pending",
  shortlisted: "status-pending",
  hired: "status-active",
  rejected: "status-rejected",
  withdrawn: "status-closed",
};

const FILTERS = [
  "all",
  "pending",
  "reviewed",
  "shortlisted",
  "hired",
  "rejected",
];

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [withdrawingId, setWithdrawingId] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get("/applications/mine")
      .then(({ data }) => setApplications(data.applications))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  const handleWithdraw = async (id) => {
    if (!confirm("Withdraw this application?")) return;
    setWithdrawingId(id);
    try {
      await api.patch(`/applications/${id}/withdraw`);
      load();
    } finally {
      setWithdrawingId(null);
    }
  };

  const filtered =
    filter === "all"
      ? applications
      : applications.filter((a) => a.status === filter);

  const counts = applications.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  if (loading)
    return (
      <p className="text-center py-20 text-muted">
        Loading your applications...
      </p>
    );

  return (
    <div>
      <DashboardTopbar
        title="My Applications"
        subtitle={`${applications.length} application${
          applications.length === 1 ? "" : "s"
        } total`}
      />

      <div className="px-6 lg:px-8 pb-12">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            tone="text-white bg-white/10"
            value={applications.length}
            label="Total"
          />
          <StatCard
            tone="text-orange bg-orange/10"
            value={counts.shortlisted || 0}
            label="Shortlisted"
          />
          <StatCard
            tone="text-teal bg-teal/10"
            value={counts.hired || 0}
            label="Hired"
          />
          <StatCard
            tone="text-brick bg-brick/10"
            value={counts.rejected || 0}
            label="Rejected"
          />
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-sm px-4 py-2 rounded-lg font-medium capitalize whitespace-nowrap transition-colors ${
                filter === f
                  ? "bg-orange text-white"
                  : "bg-surface border border-border text-muted hover:text-text"
              }`}
            >
              {f}
              {f !== "all" && counts[f] ? ` (${counts[f]})` : ""}
            </button>
          ))}
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-muted mb-4">
              {filter === "all"
                ? "You haven't applied to any jobs yet."
                : `No ${filter} applications.`}
            </p>
            <Link to="/jobs" className="btn-primary inline-block">
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((app) => (
              <div
                key={app._id}
                className={`ticket-card ${STATUS_TICKET[app.status]}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0 font-display font-bold text-sm text-muted">
                      {app.job?.title?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-text">
                          {app.job?.title || (
                            <span className="text-label italic font-normal">
                              Job removed
                            </span>
                          )}
                        </h3>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${
                            STATUS_STYLES[app.status]
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-0.5 capitalize">
                        {app.job?.category}{" "}
                        {app.job?.county && `· ${app.job.county}`}
                      </p>
                      {(app.job?.salaryMin || app.job?.salaryMax) && (
                        <p className="font-mono text-xs text-teal mt-1">
                          {formatMoney(app.job.salaryMin, app.job.currency)}
                          {app.job.salaryMax
                            ? `–${formatMoney(
                                app.job.salaryMax,
                                app.job.currency
                              )}`
                            : ""}
                          /mo
                        </p>
                      )}
                      <p className="text-xs text-label mt-1.5">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                        {app.matchScoreAtApply != null &&
                          ` · ${app.matchScoreAtApply}% match at time of application`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {app.job && (
                      <Link
                        to={`/jobs/${app.job._id}`}
                        className="btn-ghost !py-1.5 !px-3 text-xs whitespace-nowrap"
                      >
                        View Job
                      </Link>
                    )}
                    {["pending", "reviewed", "shortlisted"].includes(
                      app.status
                    ) && (
                      <button
                        onClick={() => handleWithdraw(app._id)}
                        disabled={withdrawingId === app._id}
                        className="text-xs bg-brick/10 text-brick px-3 py-1.5 rounded-lg font-medium hover:bg-brick/15 whitespace-nowrap disabled:opacity-50"
                      >
                        {withdrawingId === app._id
                          ? "Withdrawing..."
                          : "Withdraw"}
                      </button>
                    )}
                  </div>
                </div>

                {app.coverNote && (
                  <p className="text-xs text-muted italic mt-3 pt-3 border-t border-border">
                    "{app.coverNote}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ tone, value, label }) {
  return (
    <div className="card !p-4">
      <p
        className={`font-display font-extrabold text-xl leading-none inline-block px-0`}
      >
        <span
          className={`w-8 h-8 rounded-lg inline-flex items-center justify-center text-sm mr-0 ${tone}`}
          style={{ display: "none" }}
        />
        {value}
      </p>
      <p className="text-xs text-label mt-1">{label}</p>
    </div>
  );
}
