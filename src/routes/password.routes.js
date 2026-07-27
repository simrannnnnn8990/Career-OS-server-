import express from "express";

import {
  forgotPasswordController,
  resetPasswordController,
} from "../controllers/password.controller.js";

const router = express.Router();

router.post("/forgot-password", forgotPasswordController);

router.post("/reset-password", resetPasswordController);

export default router;