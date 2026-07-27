import express from "express";

import protect from "../middleware/auth.middleware.js";
import {
  analyzeResumeController,
  getLatestAnalysisController,
} from "../controllers/ats.controller.js";

const router = express.Router();

router.post("/analyze", protect, analyzeResumeController);
router.get(
  "/latest",
  protect,
  getLatestAnalysisController
);

export default router;