import express from "express";
import {
  createJob,
  getJob,
  listJobs,
  updateJob,
  deleteJob,
  employerJobStats,
} from "../controllers/jobController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/", listJobs); // public browse
router.get("/stats/mine", protect, requireRole("employer"), employerJobStats);
router.get("/:id", getJob); // public detail
router.post("/", protect, requireRole("employer"), createJob);
router.put("/:id", protect, requireRole("employer"), updateJob);
router.delete("/:id", protect, requireRole("employer"), deleteJob);

export default router;
