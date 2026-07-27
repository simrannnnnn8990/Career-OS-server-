import { getResume } from "../services/resume.service.js";
import { improveResumeWithAI } from "../services/aiResume.service.js";
import ApiResponse from "../utils/ApiResponse.js";

export const improveResumeController = async (req, res, next) => {
  console.log("1. Improve Resume API Called");

  try {
    const { targetRole, jobDescription } = req.body;

    console.log("2. Target Role:", targetRole);

    if (!targetRole?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Target role is required",
      });
    }

    console.log("3. Fetching resume from database");

    const resume = await getResume(req.user._id);

    console.log("4. Resume fetched:", Boolean(resume));

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    console.log("5. Sending resume to Gemini");

    const improvedResume = await improveResumeWithAI({
      resume,
      targetRole: targetRole.trim(),
      jobDescription: jobDescription?.trim() || "",
    });

    console.log("6. Gemini response received");

    return res.status(200).json(
      new ApiResponse(
        200,
        improvedResume,
        "Resume improved successfully"
      )
    );
  } catch (error) {
    console.error("AI Resume Controller Error:", error);
    next(error);
  }
};