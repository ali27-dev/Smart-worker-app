import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const WORKER_NAV = {
  main: [
    { to: "/dashboard/worker", label: "Dashboard", icon: "grid" },
    { to: "/jobs", label: "Browse Jobs", icon: "search" },
    { to: "/applications", label: "My Applications", icon: "file" },
    { to: "#", label: "Saved Jobs", icon: "bookmark", soon: true },
  ],
  profile: [
    { to: "/profile/worker", label: "My Profile", icon: "user" },
    { to: "#", label: "Resume / CV", icon: "doc", soon: true },
    { to: "#", label: "Skills & Certs", icon: "badge", soon: true },
  ],
  account: [
    { to: "#", label: "Settings", icon: "settings", soon: true },
    { to: "#", label: "Notifications", icon: "bell", soon: true },
  ],
};

const EMPLOYER_NAV = {
  main: [
    { to: "/dashboard/employer", label: "Dashboard", icon: "grid" },
    { to: "/jobs/new", label: "Post a Job", icon: "plus" },
  ],
  profile: [
    { to: "/profile/employer", label: "Company Profile", icon: "user" },
  ],
  account: [
    { to: "#", label: "Settings", icon: "settings", soon: true },
    { to: "#", label: "Notifications", icon: "bell", soon: true },
  ],
};

const ICONS = {
  grid: (
    <path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z" />
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6" />
    </>
  ),
  bookmark: <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a8 8 0 0116 0v1" />
    </>
  ),
  doc: (
    <>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M9 13h6M9 17h6" />
    </>
  ),
  badge: (
    <>
      <circle cx="12" cy="8" r="6" />
      <path d="M9 14l-2 7 5-3 5 3-2-7" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1-1.6 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 01-3.4 0" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  logout: (
    <>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
};

const Icon = ({ name, className = "" }) => (
  <svg
    className={className}
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {ICONS[name]}
  </svg>
);

function NavGroup({ title, items, pathname }) {
  return (
    <div className="mb-6">
      {title && <p className="section-label px-3 mb-2">{title}</p>}
      <div className="space-y-0.5">
        {items.map((item) => {
          const active = pathname === item.to;
          return (
            <Link
              key={item.label}
              to={item.soon ? "#" : item.to}
              onClick={(e) => item.soon && e.preventDefault()}
              className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-orange/15 text-orange"
                  : item.soon
                  ? "text-label cursor-default"
                  : "text-muted hover:text-text hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon name={item.icon} />
                {item.label}
              </span>
              {item.soon && (
                <span className="text-[10px] bg-white/5 text-label px-1.5 py-0.5 rounded">
                  Soon
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardSidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const nav = user?.role === "employer" ? EMPLOYER_NAV : WORKER_NAV;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-surface border-r border-border
                    flex flex-col z-50 transition-transform duration-200
                    ${
                      mobileOpen
                        ? "translate-x-0"
                        : "-translate-x-full lg:translate-x-0"
                    }`}
      >
        <div className="p-5 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-orange" />
            <span className="font-display font-extrabold text-base text-text">
              Smart Worker
            </span>
          </Link>
        </div>

        <div className="px-5 py-4 border-b border-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-orange text-white font-display font-bold flex items-center justify-center text-sm">
            {user?.fullName
              ?.split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text truncate">
              {user?.fullName}
            </p>
            <span className="text-[10px] uppercase tracking-wide text-orange font-semibold">
              {user?.role}
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <NavGroup title="Main" items={nav.main} pathname={pathname} />
          <NavGroup title="Profile" items={nav.profile} pathname={pathname} />
          <NavGroup title="Account" items={nav.account} pathname={pathname} />
        </nav>

        <div className="p-3 border-t border-border">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-brick hover:bg-brick/10 transition-colors"
          >
            <Icon name="logout" />
            Log Out
          </button>
        </div>
      </aside>
    </>
  );
}
