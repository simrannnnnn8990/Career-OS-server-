import {
  deleteRoadmap,
  getRoadmap,
  saveRoadmap,
  updateRoadmapStep,
} from "../services/roadmap.service.js";

import ApiResponse from "../utils/ApiResponse.js";

export const saveRoadmapController = async (
  req,
  res,
  next
) => {
  try {
    const roadmap = await saveRoadmap(
      req.user._id,
      req.body || {}
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        roadmap,
        "Roadmap saved successfully"
      )
    );
  } catch (error) {
    return next(error);
  }
};

export const getRoadmapController = async (
  req,
  res,
  next
) => {
  try {
    const roadmap = await getRoadmap(req.user._id);

    return res.status(200).json(
      new ApiResponse(
        200,
        roadmap,
        "Roadmap fetched successfully"
      )
    );
  } catch (error) {
    return next(error);
  }
};

export const updateRoadmapStepController = async (
  req,
  res,
  next
) => {
  try {
    const roadmap = await updateRoadmapStep(
      req.user._id,
      req.params.stepId,
      req.body || {}
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        roadmap,
        "Roadmap step updated successfully"
      )
    );
  } catch (error) {
    return next(error);
  }
};

export const deleteRoadmapController = async (
  req,
  res,
  next
) => {
  try {
    const result = await deleteRoadmap(req.user._id);

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Roadmap deleted successfully"
      )
    );
  } catch (error) {
    return next(error);
  }
};