import { useState } from "react";
import { Outlet } from "react-router-dom";
import PublicSidebar from "./PublicSidebar";
import Footer from "./Footer";

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-bg">
      <PublicSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar — hamburger only, sticky so it's always reachable */}
        <div className="lg:hidden sticky top-0 z-30 bg-bg/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg border border-border text-muted hover:text-text"
            aria-label="Open menu"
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
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-display font-extrabold text-sm text-text flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-orange" />
            Smart Worker
          </span>
          <div className="w-9" /> {/* spacer to balance the layout */}
        </div>

        <div className="flex-1">
          <Outlet />
        </div>
        <Footer />
      </div>
    </div>
  );
}
