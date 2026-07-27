import express from "express";

import protect from "../middleware/auth.middleware.js";

import {
  createApplicationController,
  deleteApplicationController,
  getApplicationController,
  getApplicationsController,
  updateApplicationController,
} from "../controllers/application.controller.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .post(createApplicationController)
  .get(getApplicationsController);

router
  .route("/:id")
  .get(getApplicationController)
  .patch(updateApplicationController)
  .delete(deleteApplicationController);

export default router;