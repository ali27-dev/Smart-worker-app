import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import JobListings from "./pages/JobListings";
import JobDetail from "./pages/JobDetail";
import PostJob from "./pages/PostJob";
import EditJob from "./pages/EditJob";
import WorkerDashboard from "./pages/WorkerDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import JobCandidates from "./pages/JobCandidates";
import JobApplicants from "./pages/JobApplicants";
import MyApplications from "./pages/MyApplications";
import WorkerProfileEdit from "./pages/WorkerProfileEdit";
import EmployerProfileEdit from "./pages/EmployerProfileEdit";
import PageNotFound from "./pages/PageNotFound";
import DashboardLayout from "./components/DashboardLayout";
import PublicLayout from "./components/PublicLayout";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Standalone auth screens — no sidebar, no navbar */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Public pages — sidebar layout */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/jobs" element={<JobListings />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
          </Route>

          {/* Authenticated dashboard pages — dashboard sidebar layout */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard/worker" element={<WorkerDashboard />} />
            <Route path="/applications" element={<MyApplications />} />
            <Route path="/profile/worker" element={<WorkerProfileEdit />} />

            <Route path="/dashboard/employer" element={<EmployerDashboard />} />
            <Route path="/jobs/new" element={<PostJob />} />
            <Route path="/jobs/:jobId/edit" element={<EditJob />} />
            <Route path="/jobs/:jobId/candidates" element={<JobCandidates />} />
            <Route path="/jobs/:jobId/applicants" element={<JobApplicants />} />
            <Route path="/profile/employer" element={<EmployerProfileEdit />} />
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
