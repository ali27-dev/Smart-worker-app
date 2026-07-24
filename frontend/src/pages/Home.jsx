import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="glow-bg">
      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 pb-16 text-center">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-orange bg-orange/10 border border-orange/25 rounded-full px-4 py-1.5 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-orange" />
          Now live · Trusted by 50,000+ users
        </span>

        <h1 className="text-4xl sm:text-5xl md:text-6xl leading-[1.08] mb-6">
          Find <span className="text-orange">Jobs</span> &amp;{" "}
          <span className="text-teal">Workers</span> Easily
        </h1>

        <p className="text-base sm:text-lg text-muted max-w-xl mx-auto mb-10">
          Smart Worker connects skilled professionals with the right
          opportunities — fast, simple, and built for the modern workforce.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
          {!user && (
            <>
              <Link
                to="/register"
                className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                Get Started Free
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link
                to="/jobs"
                className="btn-ghost w-full sm:w-auto text-center"
              >
                Browse Jobs
              </Link>
            </>
          )}
          <p>Click Button and redirect to Dashboard</p>
          {user?.role === "worker" && (
            <Link to="/dashboard/worker" className="btn-primary">
              View Your Matches
            </Link>
          )}
          {user?.role === "employer" && (
            <Link to="/dashboard/employer" className="btn-primary">
              Manage Your Jobs
            </Link>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 sm:gap-8 max-w-lg mx-auto">
          {[
            ["12K+", "Active Jobs"],
            ["38K+", "Workers"],
            ["98%", "Satisfaction"],
          ].map(([value, label]) => {
            const [num, suffix] = [
              value.match(/[\d.]+/)?.[0],
              value.replace(/[\d.]+/, ""),
            ];
            return (
              <div key={label}>
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-text">
                  {num}
                  <span className="text-orange">{suffix}</span>
                </p>
                <p className="text-[11px] sm:text-xs uppercase tracking-wider text-label mt-1">
                  {label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
        <div className="text-center mb-12">
          <p className="section-label text-orange mb-3">Why Smart Worker</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl">
            Everything you need, in one place
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
              ),
              tone: "bg-orange/15 text-orange",
              title: "Smart Job Matching",
              desc: "Our intelligent algorithm matches workers with jobs that fit their skills, location, and availability in seconds.",
            },
            {
              icon: (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M13 2L3 14h7l-1 8 11-13h-7l1-7z" />
                </svg>
              ),
              tone: "bg-teal/15 text-teal",
              title: "Hire in Minutes",
              desc: "Post a job and receive qualified applicants instantly. No lengthy forms — just fast, efficient hiring.",
            },
            {
              icon: (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" />
                </svg>
              ),
              tone: "bg-purple-500/15 text-purple-400",
              title: "Verified Profiles",
              desc: "Every worker is background-checked and skills-verified, giving employers confidence with every hire.",
            },
          ].map((f) => (
            <div key={f.title} className="card !p-6">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.tone}`}
              >
                {f.icon}
              </div>
              <h3 className="text-lg font-display font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
