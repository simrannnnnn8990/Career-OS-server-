import express from "express";

import protect from "../middleware/auth.middleware.js";

import {
  saveResumeController,
  getResumeController,
  deleteResumeController,
} from "../controllers/resume.controller.js";

const router = express.Router();

router.post("/", protect, saveResumeController);

router.get("/", protect, getResumeController);

router.delete("/", protect, deleteResumeController);

export default router;