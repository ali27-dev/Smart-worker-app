// src/pages/JobListings.jsx
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import JobCard from "../components/JobCard";
import JobSearchInput from "../components/JobSearchInput";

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

export default function JobListings() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    q: "",
    category: "",
    county: "",
    jobType: "",
    page: 1,
  });
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    // Debounce every fetch by 350ms — prevents refetch-per-keystroke
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setLoading(true);
      api
        .get("/jobs", { params: filters })
        .then(({ data }) => {
          setJobs(data.jobs);
          setPagination(data.pagination);
        })
        .finally(() => {
          setLoading(false);
          setInitialLoad(false);
        });
    }, 350);

    return () => clearTimeout(debounceRef.current);
  }, [filters]);

  const update = (field) => (e) =>
    setFilters({ ...filters, [field]: e.target.value, page: 1 });

  const activeFilterCount = ["category", "county", "jobType"].filter(
    (k) => filters[k]
  ).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <p className="section-label text-orange mb-2">
          {pagination.total ?? "…"} openings
        </p>
        <h1 className="text-3xl">Browse Jobs</h1>
        <p className="text-muted text-sm mt-1">
          Find work that fits your skills and location.
        </p>
      </div>

      <div
        className="card !p-4 mb-4"
        style={{ position: "relative", zIndex: 20 }}
      >
        <div className="flex flex-col sm:flex-row gap-2">
          <JobSearchInput
            value={filters.q}
            onChange={(val) => setFilters({ ...filters, q: val, page: 1 })}
            onSelect={(job) => navigate(`/jobs/${job._id}`)}
          />
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="btn-ghost flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
            Filters
            {activeFilterCount > 0 && (
              <span className="text-[10px] bg-orange text-white rounded-full w-4 h-4 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {filtersOpen && (
          <div className="grid sm:grid-cols-3 gap-2 mt-3 pt-3 border-t border-border">
            <select value={filters.category} onChange={update("category")}>
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select value={filters.jobType} onChange={update("jobType")}>
              <option value="">All Types</option>
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              placeholder="Country"
              value={filters.county}
              onChange={update("county")}
            />
          </div>
        )}
      </div>

      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {["category", "county", "jobType"].map((key) =>
            filters[key] ? (
              <span
                key={key}
                className="text-xs bg-orange/10 text-orange border border-orange/25 px-2.5 py-1 rounded-full flex items-center gap-1.5 capitalize"
              >
                {filters[key]}
                <button
                  onClick={() => setFilters({ ...filters, [key]: "", page: 1 })}
                  className="hover:text-orange-dark"
                >
                  ✕
                </button>
              </span>
            ) : null
          )}
        </div>
      )}

      {/* Key fix: keep a stable min-height, and keep showing the LAST results
          (with a subtle opacity dim) while refetching, instead of swapping
          in skeletons that are a different height. This is what stops the
          page — and therefore the footer — from jumping on every keystroke. */}
      <div style={{ minHeight: jobs.length ? undefined : 200 }}>
        {initialLoad ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="card !p-5 h-24 animate-pulse bg-white/5"
              />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-muted">No jobs match your filters right now.</p>
          </div>
        ) : (
          <div
            className={`space-y-3 transition-opacity duration-150 ${
              loading ? "opacity-50" : "opacity-100"
            }`}
          >
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} showApply={false} />
            ))}
          </div>
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-8">
          <button
            disabled={!pagination.hasPrev}
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            className="btn-ghost !py-2 !px-4 text-sm disabled:opacity-30"
          >
            ← Prev
          </button>
          <span className="text-sm text-muted font-mono">
            {pagination.page} / {pagination.pages}
          </span>
          <button
            disabled={!pagination.hasNext}
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            className="btn-ghost !py-2 !px-4 text-sm disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
