import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import DashboardTopbar from "../components/DashboardTopbar";

const STATUS_OPTIONS = [
  "pending",
  "reviewed",
  "shortlisted",
  "rejected",
  "hired",
];

const STATUS_STYLES = {
  pending: "bg-white/10 text-muted",
  reviewed: "bg-blue-400/15 text-blue-400",
  shortlisted: "bg-orange/15 text-orange",
  hired: "bg-teal/15 text-teal",
  rejected: "bg-brick/15 text-brick",
};

const STATUS_TICKET = {
  pending: "status-pending",
  reviewed: "status-pending",
  shortlisted: "status-pending",
  hired: "status-active",
  rejected: "status-rejected",
};

export default function JobApplicants() {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [jobTitle, setJobTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get(`/applications/jobs/${jobId}/applicants`)
      .then(({ data }) => {
        setApplications(data.applications);
        setJobTitle(data.jobTitle);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [jobId]);

  const handleStatusChange = async (appId, status) => {
    setUpdatingId(appId);
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      load();
    } finally {
      setUpdatingId(null);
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
      <p className="text-center py-20 text-muted">Loading applicants...</p>
    );

  return (
    <div>
      <DashboardTopbar
        title="Applicants"
        subtitle={`${applications.length} applicant${
          applications.length === 1 ? "" : "s"
        } for "${jobTitle}"`}
      />

      <div className="px-6 lg:px-8 pb-12">
        <Link
          to="/dashboard/employer"
          className="text-sm text-muted hover:text-orange inline-flex items-center gap-1 mb-6"
        >
          ← Back to your jobs
        </Link>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {["all", ...STATUS_OPTIONS].map((f) => (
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

        {filtered.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-muted">
              {filter === "all"
                ? "No applicants yet."
                : `No ${filter} applicants.`}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((app) => (
              <div
                key={app._id}
                className={`ticket-card ${STATUS_TICKET[app.status]}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-orange text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                      {app.worker.fullName
                        ?.split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-text">
                          {app.worker.fullName}
                        </h3>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize ${
                            STATUS_STYLES[app.status]
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-0.5">
                        {app.worker.email} · {app.worker.phone || "No phone"}
                      </p>
                      {app.matchScoreAtApply != null && (
                        <p className="font-mono text-xs text-orange mt-1">
                          {app.matchScoreAtApply}% match at time of application
                        </p>
                      )}
                      <p className="text-xs text-label mt-1">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <select
                    value={app.status}
                    onChange={(e) =>
                      handleStatusChange(app._id, e.target.value)
                    }
                    disabled={updatingId === app._id}
                    className="!w-auto text-sm shrink-0"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {app.coverNote && (
                  <p className="text-sm text-muted italic mt-3 pt-3 border-t border-border">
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
