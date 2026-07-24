import mongoose from "mongoose";

const workerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    headline: { type: String, default: "" },
    bio: { type: String, default: "" },
    skills: { type: [String], default: [] },
    experienceYears: { type: Number, default: 0, min: 0 },
    educationLevel: { type: String, default: null },
    county: { type: String, default: "" },
    town: { type: String, default: "" },
    preferredJobType: {
      type: String,
      enum: ["any", "full-time", "part-time", "contract", "freelance"],
      default: "any",
    },
    expectedSalary: { type: Number, default: null },
    isAvailable: { type: Boolean, default: true },
    resumeUrl: { type: String, default: null },
    totalApplications: { type: Number, default: 0 },
    profileViews: { type: Number, default: 0 },
    rating: { type: Number, default: null },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("WorkerProfile", workerProfileSchema);
