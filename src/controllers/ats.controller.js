import ApiResponse from "../utils/ApiResponse.js";
import {
  analyzeResume,
  getLatestAnalysis,
} from "../services/ats.service.js";

export const getLatestAnalysisController = async (
  req,
  res,
  next
) => {
  try {
    const analysis = await getLatestAnalysis(
      req.user._id
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        analysis,
        "Latest ATS analysis fetched"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const analyzeResumeController = async (
  req,
  res,
  next
) => {
  try {
    const analysis = await analyzeResume({
      userId: req.user._id,
      jobDescription: req.body.jobDescription || "",
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        analysis,
        "Resume analyzed successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};