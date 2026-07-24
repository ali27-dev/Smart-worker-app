import Job from "../models/Job.js";
import User from "../models/User.js";
import WorkerProfile from "../models/WorkerProfile.js";
import {
  matchJobsForWorker,
  matchWorkersForJob,
  explainMatch,
  TOP_N_DEFAULT,
  MAX_RESULTS,
} from "../utils/matcher.js";

const parseInt_ = (val, def, lo, hi) => {
  const n = parseInt(val);
  if (isNaN(n)) return def;
  return Math.max(lo, Math.min(hi, n));
};

const JOB_PUBLIC_FIELDS = [
  "_id",
  "title",
  "category",
  "description",
  "requirements",
  "benefits",
  "jobType",
  "workMode",
  "experienceLevel",
  "skillsRequired",
  "county",
  "town",
  "salaryMin",
  "salaryMax",
  "currency",
  "salaryNegotiable", // ← added currency
  "vacancies",
  "deadline",
  "status",
  "isFeatured",
  "views",
  "applicationCount",
  "publishedAt",
  "createdAt",
];

const WORKER_PUBLIC_FIELDS = [
  "_id",
  "fullName",
  "email",
  "phone",
  "role",
  "createdAt",
];
const WORKER_PROFILE_PUBLIC_FIELDS = [
  "headline",
  "bio",
  "skills",
  "experienceYears",
  "educationLevel",
  "county",
  "town",
  "preferredJobType",
  "isAvailable",
  "rating",
  "ratingCount",
];

const publicJob = (job) => {
  const obj = job.toObject ? job.toObject() : job;
  return Object.fromEntries(
    Object.entries(obj).filter(([k]) => JOB_PUBLIC_FIELDS.includes(k))
  );
};

const publicWorker = (worker) => {
  const result = Object.fromEntries(
    Object.entries(worker).filter(([k]) => WORKER_PUBLIC_FIELDS.includes(k))
  );
  const profile = worker.profile || {};
  result.profile = Object.fromEntries(
    Object.entries(profile).filter(([k]) =>
      WORKER_PROFILE_PUBLIC_FIELDS.includes(k)
    )
  );
  return result;
};

// 1. RANKED JOB FEED
export const matchedJobs = async (req, res) => {
  if (req.role !== "worker") {
    return res.status(403).json({
      success: false,
      error: "Only workers can use the job matching feed.",
    });
  }

  const profile = await WorkerProfile.findOne({ user: req.userId });
  if (!profile) {
    return res.status(404).json({
      success: false,
      error: "Worker profile not found. Complete your profile first.",
    });
  }

  const topN = parseInt_(req.query.topN, TOP_N_DEFAULT, 1, MAX_RESULTS);
  const minScore = parseFloat(req.query.minScore ?? 10);
  const explain = (req.query.explain ?? "true").toLowerCase() !== "false";

  const filter = { status: "active" };
  if (req.query.category) filter.category = req.query.category.toLowerCase();
  if (req.query.county)
    filter.county = { $regex: req.query.county, $options: "i" };
  if (req.query.jobType) filter.jobType = req.query.jobType.toLowerCase();

  const jobs = await Job.find(filter);

  const results = matchJobsForWorker(
    profile.toObject(),
    jobs.map((j) => j.toObject()),
    { topN, minScore, explain }
  );
  results.forEach((r) => {
    r.job = publicJob(r.job);
  });

  res.json({
    success: true,
    workerName: req.user.fullName,
    totalMatches: results.length,
    topN,
    minScore,
    results,
    profileSummary: {
      skills: profile.skills,
      county: profile.county,
      experienceYears: profile.experienceYears,
      preferredType: profile.preferredJobType,
      expectedSalary: profile.expectedSalary,
    },
  });
};

// 2. EXPLAIN A SINGLE MATCH
export const explainJobMatch = async (req, res) => {
  if (req.role !== "worker")
    return res.status(403).json({ success: false, error: "Workers only." });

  const profile = await WorkerProfile.findOne({ user: req.userId });
  if (!profile) {
    return res.status(404).json({
      success: false,
      error: "Worker profile not found. Complete your profile first.",
    });
  }

  const job = await Job.findById(req.params.jobId);
  if (!job)
    return res.status(404).json({ success: false, error: "Job not found." });

  const explanation = explainMatch(profile.toObject(), job.toObject());
  explanation.job = publicJob(job);

  res.json({ success: true, ...explanation });
};

// 3. REVERSE MATCH — top workers for a job (employer)
export const matchedWorkers = async (req, res) => {
  if (!["employer", "admin"].includes(req.role)) {
    return res.status(403).json({
      success: false,
      error: "Only employers can use the worker matching feed.",
    });
  }

  const job = await Job.findById(req.params.jobId);
  if (!job)
    return res.status(404).json({ success: false, error: "Job not found." });

  if (req.role === "employer" && job.employer.toString() !== req.userId) {
    return res.status(403).json({
      success: false,
      error: "You can only match workers against your own jobs.",
    });
  }

  const topN = parseInt_(req.query.topN, TOP_N_DEFAULT, 1, MAX_RESULTS);
  const minScore = parseFloat(req.query.minScore ?? 15);
  const explain = (req.query.explain ?? "true").toLowerCase() !== "false";

  const workers = await User.find({ role: "worker", isActive: true });
  const availableWorkers = [];

  for (const u of workers) {
    const wp = await WorkerProfile.findOne({ user: u._id });
    if (!wp || wp.isAvailable === false) continue;
    availableWorkers.push({ ...u.toSafeObject(), profile: wp.toObject() });
  }

  const results = matchWorkersForJob(job.toObject(), availableWorkers, {
    topN,
    minScore,
    explain,
  });
  results.forEach((r) => {
    r.worker = publicWorker(r.worker || {});
  });

  res.json({
    success: true,
    jobId: req.params.jobId,
    jobTitle: job.title,
    totalMatches: results.length,
    topN,
    results,
  });
};

// 4. PROFILE COMPLETENESS SCORE
export const profileScore = async (req, res) => {
  if (req.role !== "worker")
    return res.status(403).json({ success: false, error: "Workers only." });

  const profile = await WorkerProfile.findOne({ user: req.userId });
  if (!profile) {
    return res.status(404).json({
      success: false,
      error: "Worker profile not found. Complete your profile first.",
    });
  }

  const checks = [
    [
      "skills",
      Boolean(profile.skills?.length),
      20,
      "Add at least 3 skills to your profile.",
    ],
    ["county", Boolean(profile.county), 20, "Add your county/location."],
    [
      "experienceYears",
      Boolean(profile.experienceYears),
      15,
      "Set your years of experience.",
    ],
    [
      "preferredJobType",
      !["", "any", null].includes(profile.preferredJobType),
      10,
      "Set your preferred job type.",
    ],
    [
      "expectedSalary",
      profile.expectedSalary != null,
      10,
      "Add your expected monthly salary.",
    ],
    [
      "headline",
      Boolean(profile.headline),
      10,
      "Add a professional headline (e.g. 'Experienced Welder').",
    ],
    ["bio", Boolean(profile.bio), 10, "Write a short bio about yourself."],
    [
      "educationLevel",
      Boolean(profile.educationLevel),
      5,
      "Add your education level.",
    ],
  ];

  const totalWeight = checks.reduce((s, c) => s + c[2], 0);
  const earned = checks.reduce((s, c) => s + (c[1] ? c[2] : 0), 0);
  const score = Math.round((earned / totalWeight) * 100);

  const tips = checks.filter((c) => !c[1]).map((c) => c[3]);
  const done = checks
    .filter((c) => c[1])
    .map((c) =>
      c[0].replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())
    );

  res.json({
    success: true,
    profileScore: score,
    profileGrade:
      score >= 90
        ? "Excellent"
        : score >= 75
        ? "Good"
        : score >= 55
        ? "Fair"
        : score >= 35
        ? "Needs Work"
        : "Incomplete",
    completedFields: done,
    improvementTips: tips,
    impactOnMatching:
      score >= 80
        ? "Your profile is well-optimised for matching. 🎯"
        : score >= 50
        ? "A stronger profile will surface better-quality job matches."
        : "Complete your profile to unlock accurate job recommendations.",
  });
};
