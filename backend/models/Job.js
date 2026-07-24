import mongoose from "mongoose";

export const VALID_JOB_TYPES = [
  "full-time",
  "part-time",
  "contract",
  "freelance",
];
export const VALID_WORK_MODES = ["on-site", "remote", "hybrid"];
export const VALID_EXP_LEVELS = ["entry", "junior", "mid", "senior", "any"];
export const VALID_STATUSES = [
  "draft",
  "active",
  "paused",
  "closed",
  "expired",
];
export const VALID_CATEGORIES = [
  "construction",
  "cleaning",
  "driving & delivery",
  "technology",
  "hospitality",
  "security",
  "agriculture",
  "healthcare",
  "other",
];

const jobSchema = new mongoose.Schema(
  {
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    category: {
      type: String,
      enum: VALID_CATEGORIES,
      default: "other",
      lowercase: true,
    },
    description: { type: String, required: true, trim: true },
    requirements: { type: String, default: "" },
    benefits: { type: String, default: "" },
    jobType: { type: String, enum: VALID_JOB_TYPES, default: "full-time" },
    workMode: { type: String, enum: VALID_WORK_MODES, default: "on-site" },
    experienceLevel: { type: String, enum: VALID_EXP_LEVELS, default: "any" },
    skillsRequired: { type: [String], default: [] },
    county: { type: String, default: "", trim: true },
    town: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    isRemote: { type: Boolean, default: false },
    salaryMin: { type: Number, default: null },
    salaryMax: { type: Number, default: null },
    salaryNegotiable: { type: Boolean, default: false },
    vacancies: { type: Number, default: 1, min: 1 },
    deadline: { type: Date, default: null },
    status: { type: String, enum: VALID_STATUSES, default: "active" },
    isFeatured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    applicationCount: { type: Number, default: 0 },
    publishedAt: { type: Date, default: null },
    // add to jobSchema
    currency: { type: String, default: "PKR" }, // ISO code, e.g. "KES", "USD" — set at creation from employer's country
  },
  { timestamps: true }
);

// Text index for keyword search (title, description, skills, category)
jobSchema.index({ title: "text", description: "text", skillsRequired: "text" });
jobSchema.index({ status: 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ employer: 1 });

jobSchema.pre("save", function (next) {
  this.isRemote = this.workMode === "remote";
  if (
    this.isModified("status") &&
    this.status === "active" &&
    !this.publishedAt
  ) {
    this.publishedAt = new Date();
  }
  // next();
});

export default mongoose.model("Job", jobSchema);
