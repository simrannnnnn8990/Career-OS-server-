import Resume from "../models/Resume.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import {
  generateCoverLetter,
} from "../services/coverLetter.service.js";

export const generateCoverLetterController =
  async (req, res, next) => {
    try {
      const resume =
        await Resume.findOne({
          user: req.user._id,
        });

      if (!resume) {
        throw new ApiError(
          404,
          "Resume not found."
        );
      }

      const coverLetter =
        await generateCoverLetter({
          resume,
          ...req.body,
        });

      return res.json(
        new ApiResponse(
          200,
          {
            coverLetter,
          },
          "Cover letter generated successfully."
        )
      );
    } catch (error) {
      next(error);
    }
  };