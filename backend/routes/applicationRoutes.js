import express from "express";
import { protect } from "../middleware/auth.js";
import {
  applyToJob,
  withdrawApplication,
  myApplications,
  jobApplicants,
  updateApplicationStatus,
} from "../controllers/applicationController.js";

const router = express.Router();

router.post("/jobs/:jobId/apply", protect, applyToJob);
router.get("/mine", protect, myApplications);
router.patch("/:id/withdraw", protect, withdrawApplication);

router.get("/jobs/:jobId/applicants", protect, jobApplicants);
router.patch("/:id/status", protect, updateApplicationStatus);

export default router;
