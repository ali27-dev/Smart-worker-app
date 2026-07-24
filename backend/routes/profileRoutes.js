import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getWorkerProfile,
  updateWorkerProfile,
  getEmployerProfile,
  updateEmployerProfile,
} from "../controllers/profileController.js";

const router = express.Router();

router.get("/worker", protect, getWorkerProfile);
router.put("/worker", protect, updateWorkerProfile);

router.get("/employer", protect, getEmployerProfile);
router.put("/employer", protect, updateEmployerProfile);

export default router;
