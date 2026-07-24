import WorkerProfile from "../models/WorkerProfile.js";
import EmployerProfile from "../models/EmployerProfile.js";

const EDUCATION_LEVELS = [
  "none",
  "primary",
  "secondary",
  "certificate",
  "diploma",
  "degree",
  "masters",
  "phd",
];
const JOB_TYPE_PREFS = [
  "any",
  "full-time",
  "part-time",
  "contract",
  "freelance",
];

// ── GET WORKER PROFILE ────────────────────────────────────
export const getWorkerProfile = async (req, res) => {
  if (req.role !== "worker")
    return res.status(403).json({ success: false, error: "Workers only." });

  const profile = await WorkerProfile.findOne({ user: req.userId });
  if (!profile)
    return res
      .status(404)
      .json({ success: false, error: "Profile not found." });

  res.json({ success: true, profile });
};

// ── UPDATE WORKER PROFILE ─────────────────────────────────
export const updateWorkerProfile = async (req, res) => {
  if (req.role !== "worker")
    return res.status(403).json({ success: false, error: "Workers only." });

  const profile = await WorkerProfile.findOne({ user: req.userId });
  if (!profile)
    return res
      .status(404)
      .json({ success: false, error: "Profile not found." });

  const errors = [];
  const {
    headline,
    bio,
    skills,
    experienceYears,
    educationLevel,
    county,
    town,
    preferredJobType,
    expectedSalary,
    isAvailable,
  } = req.body;

  if (headline !== undefined && headline.length > 200) {
    errors.push("Headline must be under 200 characters.");
  }
  if (bio !== undefined && bio.length > 2000) {
    errors.push("Bio must be under 2000 characters.");
  }
  if (skills !== undefined) {
    if (!Array.isArray(skills)) errors.push("Skills must be a list.");
    else if (skills.length > 20) errors.push("Maximum 20 skills allowed.");
  }
  if (
    experienceYears !== undefined &&
    (isNaN(experienceYears) || experienceYears < 0 || experienceYears > 60)
  ) {
    errors.push("Experience years must be between 0 and 60.");
  }
  if (
    educationLevel !== undefined &&
    educationLevel &&
    !EDUCATION_LEVELS.includes(educationLevel)
  ) {
    errors.push(
      `Invalid education level. Choose from: ${EDUCATION_LEVELS.join(", ")}`
    );
  }
  if (
    preferredJobType !== undefined &&
    !JOB_TYPE_PREFS.includes(preferredJobType)
  ) {
    errors.push(
      `Invalid preferred job type. Choose from: ${JOB_TYPE_PREFS.join(", ")}`
    );
  }
  if (
    expectedSalary !== undefined &&
    expectedSalary !== null &&
    Number(expectedSalary) < 0
  ) {
    errors.push("Expected salary cannot be negative.");
  }

  if (errors.length) return res.status(422).json({ success: false, errors });

  const updatable = {
    headline,
    bio,
    skills,
    experienceYears,
    educationLevel,
    county,
    town,
    preferredJobType,
    expectedSalary,
    isAvailable,
  };
  Object.entries(updatable).forEach(([key, val]) => {
    if (val !== undefined) profile[key] = val;
  });

  await profile.save();
  res.json({
    success: true,
    message: "Profile updated successfully.",
    profile,
  });
};

// ── GET EMPLOYER PROFILE ──────────────────────────────────
export const getEmployerProfile = async (req, res) => {
  if (req.role !== "employer")
    return res.status(403).json({ success: false, error: "Employers only." });

  const profile = await EmployerProfile.findOne({ user: req.userId });
  if (!profile)
    return res
      .status(404)
      .json({ success: false, error: "Profile not found." });

  res.json({ success: true, profile });
};

// ── UPDATE EMPLOYER PROFILE ───────────────────────────────
export const updateEmployerProfile = async (req, res) => {
  if (req.role !== "employer")
    return res.status(403).json({ success: false, error: "Employers only." });

  const profile = await EmployerProfile.findOne({ user: req.userId });
  if (!profile)
    return res
      .status(404)
      .json({ success: false, error: "Profile not found." });

  const errors = [];
  const {
    companyName,
    industry,
    companySize,
    websiteUrl,
    description,
    county,
    town,
    country,
    registrationNo,
  } = req.body;

  if (companyName !== undefined && !companyName.trim()) {
    errors.push("Company name cannot be empty.");
  }
  if (websiteUrl && websiteUrl.trim()) {
    try {
      new URL(
        websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`
      );
    } catch {
      errors.push("Please enter a valid website URL.");
    }
  }
  if (description !== undefined && description.length > 2000) {
    errors.push("Description must be under 2000 characters.");
  }

  if (errors.length) return res.status(422).json({ success: false, errors });

  const updatable = {
    companyName,
    industry,
    companySize,
    websiteUrl,
    description,
    county,
    town,
    country,
    registrationNo,
  };
  Object.entries(updatable).forEach(([key, val]) => {
    if (val !== undefined)
      profile[key] = typeof val === "string" ? val.trim() : val;
  });

  await profile.save();
  res.json({
    success: true,
    message: "Company profile updated successfully.",
    profile,
  });
};
