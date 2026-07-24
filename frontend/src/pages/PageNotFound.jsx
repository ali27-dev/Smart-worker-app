import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PageNotFound() {
  const { user } = useAuth();

  const homeLink =
    user?.role === "worker"
      ? "/dashboard/worker"
      : user?.role === "employer"
      ? "/dashboard/employer"
      : "/";

  return (
    <div className="glow-bg min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="font-display font-extrabold text-8xl text-orange leading-none mb-2">
          404
        </p>
        <h1 className="text-2xl mb-3">Page not found</h1>
        <p className="text-muted text-sm mb-8">
          The page you're looking for doesn't exist or may have been moved.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to={homeLink} className="btn-primary w-full sm:w-auto">
            {user ? "Back to Dashboard" : "Back to Home"}
          </Link>
          <Link to="/jobs" className="btn-ghost w-full sm:w-auto">
            Browse Jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
