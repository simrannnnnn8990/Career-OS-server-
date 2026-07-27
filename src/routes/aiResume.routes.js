import { Router } from "express";

import protect from "../middleware/auth.middleware.js";
import { improveResumeController } from "../controllers/aiResume.controller.js";

const router = Router();

router.post("/improve", protect, improveResumeController);

export default router;