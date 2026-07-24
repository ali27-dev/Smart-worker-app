import Application, { VALID_APP_STATUSES } from "../models/Application.js";
import Job from "../models/Job.js";
import WorkerProfile from "../models/WorkerProfile.js";
import { scoreJobForApplication } from "../utils/matcher.js";

// ── APPLY (worker) ────────────────────────────────────────
export const applyToJob = async (req, res) => {
  if (req.role !== "worker") {
    return res
      .status(403)
      .json({ success: false, error: "Only workers can apply to jobs." });
  }

  const job = await Job.findById(req.params.jobId);
  if (!job)
    return res.status(404).json({ success: false, error: "Job not found." });
  if (job.status !== "active") {
    return res.status(400).json({
      success: false,
      error: "This job is no longer accepting applications.",
    });
  }

  const existing = await Application.findOne({
    job: job._id,
    worker: req.userId,
  });
  if (existing) {
    return res.status(409).json({
      success: false,
      error: "You have already applied to this job.",
      applicationStatus: existing.status,
    });
  }

  const coverNote = (req.body.coverNote || "").trim();
  if (coverNote.length > 1000) {
    return res.status(422).json({
      success: false,
      errors: ["Cover note must be under 1000 characters."],
    });
  }

  const profile = await WorkerProfile.findOne({ user: req.userId });
  const matchScore = profile
    ? scoreJobForApplication(profile.toObject(), job.toObject())
    : null;

  const application = await Application.create({
    job: job._id,
    worker: req.userId,
    employer: job.employer,
    coverNote,
    matchScoreAtApply: matchScore,
  });

  job.applicationCount += 1;
  await job.save();

  res.status(201).json({
    success: true,
    message: `Application submitted for ${job.title}! 🎉`,
    application,
  });
};

// ── WITHDRAW (worker) ─────────────────────────────────────
export const withdrawApplication = async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application)
    return res
      .status(404)
      .json({ success: false, error: "Application not found." });
  if (application.worker.toString() !== req.userId) {
    return res
      .status(403)
      .json({ success: false, error: "Permission denied." });
  }
  if (["hired", "rejected", "withdrawn"].includes(application.status)) {
    return res.status(400).json({
      success: false,
      error: `Cannot withdraw an application marked as ${application.status}.`,
    });
  }

  application.status = "withdrawn";
  application.withdrawnAt = new Date();
  await application.save();

  res.json({ success: true, message: "Application withdrawn.", application });
};

// ── MY APPLICATIONS (worker) ──────────────────────────────
export const myApplications = async (req, res) => {
  if (req.role !== "worker")
    return res.status(403).json({ success: false, error: "Workers only." });

  const { status = "" } = req.query;
  const filter = { worker: req.userId };
  if (status) filter.status = status;

  const applications = await Application.find(filter)
    .populate("job", "title category county jobType salaryMin salaryMax status")
    .sort({ createdAt: -1 });

  res.json({ success: true, total: applications.length, applications });
};

// ── APPLICANTS FOR A JOB (employer) ───────────────────────
export const jobApplicants = async (req, res) => {
  if (!["employer", "admin"].includes(req.role)) {
    return res.status(403).json({ success: false, error: "Employers only." });
  }

  const job = await Job.findById(req.params.jobId);
  if (!job)
    return res.status(404).json({ success: false, error: "Job not found." });
  if (req.role === "employer" && job.employer.toString() !== req.userId) {
    return res.status(403).json({
      success: false,
      error: "You can only view applicants for your own jobs.",
    });
  }

  const { status = "" } = req.query;
  const filter = { job: job._id };
  if (status) filter.status = status;

  const applications = await Application.find(filter)
    .populate("worker", "fullName email phone")
    .sort({ matchScoreAtApply: -1, createdAt: -1 });

  res.json({
    success: true,
    jobTitle: job.title,
    total: applications.length,
    applications,
  });
};

// ── UPDATE STATUS (employer) ──────────────────────────────
export const updateApplicationStatus = async (req, res) => {
  if (!["employer", "admin"].includes(req.role)) {
    return res.status(403).json({ success: false, error: "Employers only." });
  }

  const { status } = req.body;
  if (!VALID_APP_STATUSES.includes(status)) {
    return res.status(422).json({
      success: false,
      errors: [`Invalid status. Choose from: ${VALID_APP_STATUSES.join(", ")}`],
    });
  }

  const application = await Application.findById(req.params.id).populate("job");
  if (!application)
    return res
      .status(404)
      .json({ success: false, error: "Application not found." });
  if (application.job.employer.toString() !== req.userId) {
    return res
      .status(403)
      .json({ success: false, error: "Permission denied." });
  }

  application.status = status;
  application.reviewedAt = new Date();
  await application.save();

  res.json({
    success: true,
    message: `Application marked as ${status}.`,
    application,
  });
};
