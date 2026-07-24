import { useState, useRef, useEffect } from "react";
import api from "../api/axios";

export default function JobSearchInput({
  value,
  onChange,
  onSelect,
  placeholder = "Search job titles, skills...",
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);
  const debounceRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Debounced fetch
  useEffect(() => {
    if (!value || value.trim().length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSuggestions([]);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/jobs", {
          params: { q: value, perPage: 6 },
        });
        setSuggestions(data.jobs);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [value]);

  return (
    // relative wrapper — the dropdown below anchors to THIS, not the page
    <div ref={wrapperRef} className="relative flex-1">
      <svg
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-label z-10"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </svg>
      <input
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          if (e.target.value.length >= 2) setOpen(true);
        }}
        onFocus={() =>
          value.length >= 2 && suggestions.length > 0 && setOpen(true)
        }
        className="pl-11"
        autoComplete="off"
      />

      {/* ── This is the fix ──────────────────────────────
          absolute + top-full: floats BELOW the input, over
          the page content, contributing ZERO height to the
          document flow. Nothing below it ever moves. */}
      {open && (loading || suggestions.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-border rounded-xl shadow-2xl shadow-black/40 z-50 overflow-hidden max-h-80 overflow-y-auto">
          {loading ? (
            <p className="text-sm text-label px-4 py-3">Searching...</p>
          ) : (
            suggestions.map((job) => (
              <button
                key={job._id}
                type="button"
                onClick={() => {
                  onSelect(job);
                  setOpen(false);
                }}
                className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors border-b border-border last:border-b-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text truncate">
                    {job.title}
                  </p>
                  <p className="text-xs text-muted capitalize truncate">
                    {job.category} · {job.county || "Remote"}
                  </p>
                </div>
                <span className="text-[10px] text-label uppercase shrink-0">
                  {job.jobType}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
