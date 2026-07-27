import {
  createPasswordResetToken,
  resetUserPassword,
} from "../services/password.service.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { sendEmail } from "../utils/sendEmail.js";

export const forgotPasswordController = async (
  req,
  res,
  next
) => {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      throw new ApiError(400, "Email is required");
    }

    const result = await createPasswordResetToken(email);

    if (result.userExists) {
      const resetUrl =
        `${process.env.FRONTEND_URL || "http://localhost:3000"}` +
        `/reset-password?token=${result.resetToken}`;

      await sendEmail({
        to: result.user.email,
        subject: "Reset your CareerOS password",
        text: `Reset your password using this link: ${resetUrl}`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Reset your CareerOS password</h2>

            <p>Hello ${result.user.name},</p>

            <p>
              We received a request to reset your password.
              Click the button below to create a new password.
            </p>

            <p>
              <a
                href="${resetUrl}"
                style="
                  display: inline-block;
                  padding: 12px 20px;
                  background: #0f766e;
                  color: #ffffff;
                  text-decoration: none;
                  border-radius: 8px;
                  font-weight: bold;
                "
              >
                Reset Password
              </a>
            </p>

            <p>This link will expire in 15 minutes.</p>

            <p>
              If you did not request this, you can safely ignore this email.
            </p>
          </div>
        `,
      });
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "If an account exists, password reset instructions have been sent"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const resetPasswordController = async (
  req,
  res,
  next
) => {
  try {
    const { token, newPassword } = req.body;

    if (!token) {
      throw new ApiError(400, "Reset token is required");
    }

    if (!newPassword || newPassword.length < 8) {
      throw new ApiError(
        400,
        "Password must be at least 8 characters"
      );
    }

    await resetUserPassword({
      token,
      newPassword,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Password reset successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};