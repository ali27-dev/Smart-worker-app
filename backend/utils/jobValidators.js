import {
  VALID_CATEGORIES,
  VALID_JOB_TYPES,
  VALID_WORK_MODES,
} from "../models/Job.js";

export const validateJobPayload = (data) => {
  const errors = [];

  const title = (data.title || "").trim();
  if (!title) errors.push("Job title is required.");
  else if (title.length < 3)
    errors.push("Job title must be at least 3 characters.");
  else if (title.length > 150)
    errors.push("Job title must be under 150 characters.");

  const desc = (data.description || "").trim();
  if (!desc) errors.push("Job description is required.");
  else if (desc.length < 30)
    errors.push("Description must be at least 30 characters.");

  const category = (data.category || "").toLowerCase().trim();
  if (category && !VALID_CATEGORIES.includes(category)) {
    errors.push(
      `Invalid category. Choose from: ${VALID_CATEGORIES.sort().join(", ")}`
    );
  }

  const jobType = (data.jobType || "").toLowerCase();
  if (jobType && !VALID_JOB_TYPES.includes(jobType)) {
    errors.push(`Invalid jobType. Choose: ${VALID_JOB_TYPES.join(", ")}`);
  }

  const workMode = (data.workMode || "").toLowerCase();
  if (workMode && !VALID_WORK_MODES.includes(workMode)) {
    errors.push(`Invalid workMode. Choose: ${VALID_WORK_MODES.join(", ")}`);
  }

  const { salaryMin, salaryMax } = data;
  if (salaryMin != null && Number(salaryMin) < 0)
    errors.push("salaryMin cannot be negative.");
  if (salaryMax != null && Number(salaryMax) < 0)
    errors.push("salaryMax cannot be negative.");
  if (
    salaryMin != null &&
    salaryMax != null &&
    Number(salaryMin) > Number(salaryMax)
  ) {
    errors.push("salaryMin cannot be greater than salaryMax.");
  }

  if (data.deadline) {
    const dl = new Date(data.deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (isNaN(dl.getTime()))
      errors.push("Deadline must be a valid date (YYYY-MM-DD).");
    else if (dl <= today) errors.push("Deadline must be a future date.");
  }

  if (data.skillsRequired && !Array.isArray(data.skillsRequired)) {
    errors.push("skillsRequired must be a list.");
  } else if (data.skillsRequired?.length > 15) {
    errors.push("Maximum 15 skills allowed.");
  }

  return errors;
};
