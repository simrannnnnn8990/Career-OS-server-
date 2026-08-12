import Resume from "../models/Resume.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { improveResume } from "../services/resumeImprover.service.js";

export const improveResumeController = async (
  req,
  res,
  next
) => {
  try {
    const resume = await Resume.findOne({
      user: req.user._id,
    });

    if (!resume) {
      throw new ApiError(404, "Resume not found.");
    }

    const improvedResume = await improveResume(resume);

    return res.json(
      new ApiResponse(
        200,
        improvedResume,
        "Resume improved successfully."
      )
    );
  } catch (error) {
    next(error);
  }
};