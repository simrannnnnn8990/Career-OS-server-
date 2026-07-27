import express from "express";
import {
  register,
  login,
  getProfile,
  updateProfileController,
  changePasswordController,
   updatePreferencesController,
  uploadProfileImageController,
} from "../controllers/auth.controller.js";
import protect from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfileController);
router.put("/change-password", protect, changePasswordController);
router.put("/preferences", protect, updatePreferencesController);
router.put(
  "/profile-image",
  protect,
  upload.single("profileImage"),
  uploadProfileImageController
);

export default router;