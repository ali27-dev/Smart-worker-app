import express from "express";
import { protect } from "../middleware/auth.js";
import {
  matchedJobs,
  explainJobMatch,
  matchedWorkers,
  profileScore,
} from "../controllers/matchController.js";

const router = express.Router();

router.get("/jobs", protect, matchedJobs);
router.get("/jobs/:jobId", protect, explainJobMatch);
router.get("/workers/:jobId", protect, matchedWorkers);
router.get("/profile-score", protect, profileScore);

export default router;
