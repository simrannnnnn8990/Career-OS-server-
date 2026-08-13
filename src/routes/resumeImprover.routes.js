import express from "express";
import protect from "../middleware/auth.middleware.js";
// import { improveResumeController } from "../controllers/aiResume.controller.js";
import { improveResumeController } from "../controllers/aiResume.controller.js";

const router = express.Router();

router.post(
  "/",
  protect,
  improveResumeController
);

export default router;