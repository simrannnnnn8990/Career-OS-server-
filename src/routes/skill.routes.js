import express from "express";

import protect from "../middleware/auth.middleware.js";

import {
  createSkillController,
  deleteSkillController,
  getSkillsController,
  updateSkillController,
} from "../controllers/skill.controller.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .post(createSkillController)
  .get(getSkillsController);

router
  .route("/:id")
  .patch(updateSkillController)
  .delete(deleteSkillController);

export default router;