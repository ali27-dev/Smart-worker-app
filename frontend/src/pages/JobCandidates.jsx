import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import DashboardTopbar from "../components/DashboardTopbar";
import { gradeClass } from "../utils/gradeStyle";

export default function JobCandidates() {
  const { jobId } = useParams();
  const [results, setResults] = useState([]);
  const [jobTitle, setJobTitle] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/match/workers/${jobId}`)
      .then(({ data }) => {
        setResults(data.results);
        setJobTitle(data.jobTitle);
      })
      .catch((err) =>
        setError(err.response?.data?.error || "Could not load candidates.")
      )
      .finally(() => setLoading(false));
  }, [jobId]);

  if (loading)
    return (
      <p className="text-center py-20 text-muted">
        Finding matching candidates...
      </p>
    );

  return (
    <div>
      <DashboardTopbar
        title="Find Candidates"
        subtitle={`Best-matched workers for "${jobTitle}"`}
      />

      <div className="px-6 lg:px-8 pb-12">
        <Link
          to="/dashboard/employer"
          className="text-sm text-muted hover:text-orange inline-flex items-center gap-1 mb-6"
        >
          ← Back to your jobs
        </Link>

        {error && (
          <div className="card text-center py-12">
            <p className="text-brick">{error}</p>
          </div>
        )}

        {!error && results.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-muted">
              No matching candidates found yet — check back as more workers
              join.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((r) => (
              <div key={r.worker._id} className="ticket-card status-active">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-orange text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                      {r.worker.fullName
                        ?.split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-text">
                          {r.worker.fullName}
                        </h3>
                        <span
                          className={`grade-stamp !w-8 !h-8 !text-xs ${gradeClass(
                            r.matchGrade
                          )}`}
                        >
                          {r.matchGrade}
                        </span>
                      </div>
                      <p className="text-sm text-muted">
                        {r.worker.profile?.headline || "No headline set"}
                      </p>
                      <p className="text-xs text-label mt-1">
                        📍 {r.worker.profile?.county || "Unspecified"} ·{" "}
                        {r.worker.profile?.experienceYears || 0} yrs experience
                      </p>

                      {r.worker.profile?.skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {r.worker.profile.skills.slice(0, 6).map((s, i) => (
                            <span
                              key={i}
                              className="text-[11px] bg-white/5 text-muted px-2 py-0.5 rounded-md"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <p className="font-mono text-lg font-bold text-orange">
                      {r.matchScore}%
                    </p>
                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === r.worker._id ? null : r.worker._id
                        )
                      }
                      className="text-xs text-orange hover:text-orange-dark font-medium whitespace-nowrap"
                    >
                      {expandedId === r.worker._id
                        ? "Hide details"
                        : "View breakdown"}
                    </button>
                  </div>
                </div>

                {expandedId === r.worker._id && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                      {Object.entries(r.matchBreakdown).map(([dim, val]) => (
                        <div
                          key={dim}
                          className="bg-white/5 rounded-lg p-2.5 text-center"
                        >
                          <p className="text-[10px] text-label capitalize mb-1">
                            {dim}
                          </p>
                          <p className="font-mono font-semibold text-sm text-text">
                            {val}
                          </p>
                        </div>
                      ))}
                    </div>
                    <ul className="text-sm text-muted space-y-1">
                      {r.matchReasons.map((reason, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-orange">•</span> {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
