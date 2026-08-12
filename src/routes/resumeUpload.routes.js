import express from "express";

// import { verifyJWT } from "../middleware/auth.middleware.js";
import protect from "../middleware/auth.middleware.js";
import { resumeUpload } from "../middleware/resumeUpload.middleware.js";

import { uploadResumeController } from "../controllers/resumeUpload.controller.js";

const router = express.Router();

router.post(
  "/",
  protect,
  resumeUpload.single("resume"),
  uploadResumeController
);

export default router;