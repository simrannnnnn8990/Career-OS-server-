import express from "express";

// import { verifyJWT } from "../middleware/auth.middleware.js";
import protect from "../middleware/auth.middleware.js";
import {
  generateCoverLetterController,
} from "../controllers/coverLetter.controller.js";

const router = express.Router();

router.post(
  "/generate",
  // verifyJWT,
  protect,
  generateCoverLetterController
);

export default router;