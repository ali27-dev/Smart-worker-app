import mongoose from "mongoose";

export const VALID_APP_STATUSES = [
  "pending",
  "reviewed",
  "shortlisted",
  "rejected",
  "hired",
  "withdrawn",
];

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    coverNote: { type: String, default: "", maxlength: 1000 },
    status: { type: String, enum: VALID_APP_STATUSES, default: "pending" },
    matchScoreAtApply: { type: Number, default: null },
    reviewedAt: { type: Date, default: null },
    withdrawnAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// A worker can only apply to a given job once
applicationSchema.index({ job: 1, worker: 1 }, { unique: true });
applicationSchema.index({ worker: 1, status: 1 });
applicationSchema.index({ employer: 1, status: 1 });

export default mongoose.model("Application", applicationSchema);
