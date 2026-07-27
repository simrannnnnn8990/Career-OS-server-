import {
  saveResume,
  getResume,
  deleteResume,
} from "../services/resume.service.js";

import ApiResponse from "../utils/ApiResponse.js";

export const saveResumeController = async (req, res, next) => {
  try {
    const resume = await saveResume(req.user._id, req.body);

    return res.status(200).json(
      new ApiResponse(
        200,
        resume,
        "Resume saved successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getResumeController = async (req, res, next) => {
  try {
    const resume = await getResume(req.user._id);

    return res.status(200).json(
      new ApiResponse(
        200,
        resume,
        "Resume fetched successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const deleteResumeController = async (req, res, next) => {
  try {
    await deleteResume(req.user._id);

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Resume deleted successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};