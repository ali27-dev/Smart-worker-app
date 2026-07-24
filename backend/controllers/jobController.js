import Job from "../models/Job.js";
import EmployerProfile from "../models/EmployerProfile.js";
import { currencyForCountry } from "../utils/currency.js";
import { validateJobPayload } from "../utils/jobValidators.js";

// ── CREATE ────────────────────────────────────────────────
export const createJob = async (req, res) => {
  const errors = validateJobPayload(req.body);
  if (errors.length) {
    return res.status(422).json({ success: false, errors });
  }

  const employerProfile = await EmployerProfile.findOne({ user: req.userId });
  const currency = currencyForCountry(employerProfile?.country).code;

  const job = await Job.create({
    employer: req.userId,
    title: req.body.title.trim(),
    category: (req.body.category || "other").toLowerCase().trim(),
    description: req.body.description.trim(),
    requirements: req.body.requirements || "",
    benefits: req.body.benefits || "",
    jobType: (req.body.jobType || "full-time").toLowerCase(),
    workMode: (req.body.workMode || "on-site").toLowerCase(),
    experienceLevel: (req.body.experienceLevel || "any").toLowerCase(),
    skillsRequired: req.body.skillsRequired || [],
    county: req.body.county || "",
    town: req.body.town || "",
    address: req.body.address || "",
    salaryMin: req.body.salaryMin ?? null,
    salaryMax: req.body.salaryMax ?? null,
    currency,
    salaryNegotiable: req.body.salaryNegotiable || false,
    vacancies: req.body.vacancies || 1,
    deadline: req.body.deadline || null,
    status: req.body.status || "active",
    isFeatured: req.body.isFeatured || false,
  });

  res.status(201).json({ success: true, job });
};

// ── READ ONE ──────────────────────────────────────────────
export const getJob = async (req, res) => {
  const job = await Job.findById(req.params.id).populate(
    "employer",
    "fullName email"
  );
  if (!job)
    return res.status(404).json({ success: false, error: "Job not found." });

  job.views += 1;
  await job.save();

  res.json({ success: true, job });
};

// ── LIST / SEARCH / FILTER / PAGINATE ────────────────────────
export const listJobs = async (req, res) => {
  const {
    status = "active",
    q = "",
    category = "",
    jobType = "",
    workMode = "",
    county = "",
    expLevel = "",
    salaryMin,
    salaryMax,
    employerId,
    featuredOnly,
    sortBy = "newest",
    page = 1,
    perPage = 10,
  } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category.toLowerCase();
  if (jobType) filter.jobType = jobType.toLowerCase();
  if (workMode) filter.workMode = workMode.toLowerCase();
  if (county) filter.county = { $regex: county, $options: "i" };
  if (expLevel) filter.experienceLevel = expLevel.toLowerCase();
  if (employerId) filter.employer = employerId;
  if (featuredOnly === "true") filter.isFeatured = true;
  if (salaryMin) filter.salaryMax = { $gte: Number(salaryMin) };
  if (salaryMax) filter.salaryMin = { $lte: Number(salaryMax) };
  if (q) filter.$text = { $search: q };

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    salary_high: { salaryMax: -1 },
    salary_low: { salaryMin: 1 },
    most_applied: { applicationCount: -1 },
  };
  const sort = { isFeatured: -1, ...(sortMap[sortBy] || sortMap.newest) };

  const pageNum = Math.max(1, parseInt(page));
  const limit = Math.max(1, parseInt(perPage));
  const skip = (pageNum - 1) * limit;

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort(sort).skip(skip).limit(limit),
    Job.countDocuments(filter),
  ]);

  const pages = Math.max(1, Math.ceil(total / limit));

  res.json({
    success: true,
    jobs,
    pagination: {
      page: pageNum,
      perPage: limit,
      total,
      pages,
      hasNext: pageNum < pages,
      hasPrev: pageNum > 1,
    },
  });
};

// ── UPDATE ────────────────────────────────────────────────
export const updateJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job)
    return res.status(404).json({ success: false, error: "Job not found." });
  if (job.employer.toString() !== req.userId) {
    return res.status(403).json({
      success: false,
      error: "You do not have permission to edit this job.",
    });
  }
  if (job.status === "closed") {
    return res
      .status(400)
      .json({ success: false, error: "Closed jobs cannot be edited." });
  }

  const updatable = [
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
    "address",
    "salaryMin",
    "salaryMax",
    "salaryNegotiable",
    "vacancies",
    "deadline",
    "isFeatured",
  ];
  updatable.forEach((field) => {
    if (field in req.body) {
      job[field] =
        typeof req.body[field] === "string"
          ? req.body[field].trim()
          : req.body[field];
    }
  });

  if (req.body.status) {
    const wasActive = job.status === "active";
    job.status = req.body.status;
    if (req.body.status === "active" && !wasActive)
      job.publishedAt = new Date();
  }

  await job.save();
  res.json({ success: true, job });
};

// ── DELETE (soft — close) ────────────────────────────────────
export const deleteJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job)
    return res.status(404).json({ success: false, error: "Job not found." });
  if (job.employer.toString() !== req.userId) {
    return res
      .status(403)
      .json({ success: false, error: "Permission denied." });
  }

  job.status = "closed";
  await job.save();
  res.json({ success: true, message: "Job closed successfully." });
};

// ── EMPLOYER STATS ────────────────────────────────────────
export const employerJobStats = async (req, res) => {
  const jobs = await Job.find({ employer: req.userId });
  res.json({
    success: true,
    stats: {
      total: jobs.length,
      active: jobs.filter((j) => j.status === "active").length,
      draft: jobs.filter((j) => j.status === "draft").length,
      paused: jobs.filter((j) => j.status === "paused").length,
      closed: jobs.filter((j) => j.status === "closed").length,
      totalApps: jobs.reduce((sum, j) => sum + j.applicationCount, 0),
      totalViews: jobs.reduce((sum, j) => sum + j.views, 0),
    },
  });
};
