// src/components/Footer.jsx
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-ink text-white/60 mt-20 border-t border-white/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <p className="font-display font-extrabold text-lg text-white flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange" />
              Smart Worker
            </p>
            <p className="text-sm text-white/40 leading-relaxed">
              Matching skilled workers with real jobs — scored on skills,
              location, and fit.
            </p>
          </div>

          <div>
            <p className="section-label text-white/40 mb-3">For Workers</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/jobs" className="hover:text-amber transition-colors">
                  Browse Jobs
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-amber transition-colors"
                >
                  Create Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="section-label text-white/40 mb-3">For Employers</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/register"
                  className="hover:text-amber transition-colors"
                >
                  Post a Job
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-amber transition-colors"
                >
                  Find Candidates
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="section-label text-white/40 mb-3">Company</p>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-amber transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-amber transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/30">
          <p>
            &copy; {new Date().getFullYear()} Smart Worker App. All rights
            reserved.
          </p>
          <p className="font-mono">Built with the MERN stack</p>
        </div>
      </div>
    </footer>
  );
}
