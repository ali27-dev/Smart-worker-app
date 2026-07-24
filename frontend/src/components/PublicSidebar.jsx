import { Link, useLocation } from "react-router-dom";

const NAV = [
  { to: "/", label: "Home", icon: "home" },
  { to: "/jobs", label: "Browse Jobs", icon: "search" },
];

const ICONS = {
  home: (
    <>
      <path d="M3 10l9-7 9 7" />
      <path d="M5 9v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V9" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
};

const Icon = ({ name }) => (
  <svg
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

export default function PublicSidebar({ mobileOpen, onClose }) {
  const { pathname } = useLocation();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-surface border-r border-border
                    flex flex-col z-50 transition-transform duration-200 ease-out
                    ${
                      mobileOpen
                        ? "translate-x-0"
                        : "-translate-x-full lg:translate-x-0"
                    }`}
      >
        <div className="p-5 border-b border-border flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" onClick={onClose}>
            <span className="w-2 h-2 rounded-full bg-orange" />
            <span className="font-display font-extrabold text-base text-text">
              Smart Worker
            </span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden text-muted hover:text-text"
            aria-label="Close menu"
            type="button"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4">
          <p className="section-label px-3 mb-2">Explore</p>
          <div className="space-y-0.5">
            {NAV.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-orange/15 text-orange"
                      : "text-muted hover:text-text hover:bg-white/5"
                  }`}
                >
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-border space-y-2">
          <Link
            to="/login"
            onClick={onClose}
            className="w-full block text-center px-4 py-2.5 rounded-lg text-sm font-medium text-muted border border-border hover:text-text hover:bg-white/5 transition-colors"
          >
            Log In
          </Link>
          <Link
            to="/register"
            onClick={onClose}
            className="w-full block text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-orange text-white hover:bg-orange-dark transition-colors"
          >
            Register
          </Link>
        </div>
      </aside>
    </>
  );
}
