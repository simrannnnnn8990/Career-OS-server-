import express from "express";
import protect from "../middleware/auth.middleware.js";

import {
  deleteRoadmapController,
  getRoadmapController,
  saveRoadmapController,
  updateRoadmapStepController,
} from "../controllers/roadmap.controller.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .post(saveRoadmapController)
  .get(getRoadmapController)
  .delete(deleteRoadmapController);

router
  .route("/steps/:stepId")
  .patch(updateRoadmapStepController);

export default router;