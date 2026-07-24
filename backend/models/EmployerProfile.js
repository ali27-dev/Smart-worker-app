import mongoose from "mongoose";

const employerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    companyName: { type: String, required: true, trim: true },
    companyLogoUrl: { type: String, default: null },
    industry: { type: String, default: "" },
    companySize: { type: String, default: null },
    websiteUrl: { type: String, default: "" },
    description: { type: String, default: "" },
    county: { type: String, default: "" },
    town: { type: String, default: "" },
    isVerifiedCompany: { type: Boolean, default: false },
    registrationNo: { type: String, default: "" },
    totalJobsPosted: { type: Number, default: 0 },
    totalHires: { type: Number, default: 0 },
    rating: { type: Number, default: null },
    ratingCount: { type: Number, default: 0 },
    // add alongside county/town
    country: { type: String, default: "Pakistan" },
  },
  { timestamps: true }
);

export default mongoose.model("EmployerProfile", employerProfileSchema);
