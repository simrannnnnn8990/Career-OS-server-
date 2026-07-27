
import ApiResponse from "../utils/ApiResponse.js";
import {
  registerUser,
  loginUser,
  updateProfile,
  changePassword,
  updatePreferences,
} from "../services/auth.service.js";

import { uploadProfileImage } from "../services/profileImage.service.js";

// registerUser

export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json(
      new ApiResponse(
        201,
        user,
        "Account created successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

// loginUser

export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Login successful"
      )
    );
  } catch (error) {
    next(error);
  }
};

// getProfile

export const getProfile = async (req, res) => {
  return res.status(200).json(
    new ApiResponse(
      200,
      req.user,
      "Profile fetched successfully"
    )
  );
};

// updateProfileController

export const updateProfileController = async (req, res, next) => {
  try {
    const user = await updateProfile(
      req.user._id,
      req.body
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        user,
        "Profile updated successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};
 
// changePassword

export const changePasswordController = async (
  req,
  res,
  next
) => {
  try {
    await changePassword(
      req.user._id,
      req.body
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Password changed successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const updatePreferencesController = async (
  req,
  res,
  next
) => {
  try {
    const preferences = await updatePreferences(
      req.user._id,
      req.body
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        preferences,
        "Preferences updated successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

// uploadProfileImageController

export const uploadProfileImageController = async (
  req,
  res,
  next
) => {
  try {
    const user = await uploadProfileImage(
      req.user._id,
      req.file
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        user,
        "Profile image uploaded successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};