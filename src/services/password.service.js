import crypto from "crypto";

import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

export const createPasswordResetToken = async (email) => {
  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  });

  /*
   * Security ke liye email exist na hone par bhi
   * same success response diya jayega.
   */
  if (!user) {
    return {
      userExists: false,
      resetToken: null,
    };
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

  await user.save({
    validateBeforeSave: false,
  });

  return {
    userExists: true,
    resetToken,
    user,
  };
};

export const resetUserPassword = async ({
  token,
  newPassword,
}) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: {
      $gt: Date.now(),
    },
  }).select("+password");

  if (!user) {
    throw new ApiError(
      400,
      "Reset link is invalid or has expired"
    );
  }

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;

  await user.save();

  return true;
};