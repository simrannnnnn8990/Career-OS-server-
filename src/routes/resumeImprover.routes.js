import express from "express";
// import { verifyJWT } from "../middleware/auth.middleware.js";
import protect from "../middleware/auth.middleware.js";
import { improveResumeController } from "../controllers/resumeImprover.controller.js";

const router = express.Router();

router.post(
  "/",
  // verifyJWT,
  protect,
  improveResumeController
);

export default router;