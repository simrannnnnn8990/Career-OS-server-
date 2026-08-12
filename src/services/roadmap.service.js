import mongoose from "mongoose";

import Roadmap from "../models/Roadmap.js";
import ApiError from "../utils/ApiError.js";

const ROADMAP_FIELDS = ["goal", "steps"];

const STEP_FIELDS = [
  "title",
  "description",
  "duration",
  "status",
  "progress",
  "skills",
];

const sanitizeData = (data = {}, allowedFields = []) => {
  return Object.fromEntries(
    Object.entries(data).filter(([key]) =>
      allowedFields.includes(key)
    )
  );
};

export const saveRoadmap = async (
  userId,
  roadmapData = {}
) => {
  const safeRoadmapData = sanitizeData(
    roadmapData,
    ROADMAP_FIELDS
  );

  if (Object.keys(safeRoadmapData).length === 0) {
    throw new ApiError(
      400,
      "Roadmap goal or steps are required"
    );
  }

  const roadmap = await Roadmap.findOneAndUpdate(
    { user: userId },
    {
      $set: safeRoadmapData,
      $setOnInsert: {
        user: userId,
      },
    },
    // {
    //   new: true,
    //   upsert: true,
    //   runValidators: true,
    //   setDefaultsOnInsert: true,
    // }

    {
  returnDocument: "after",
  upsert: true,
  runValidators: true,
  setDefaultsOnInsert: true,
}
  );

  return roadmap;
};

export const getRoadmap = async (userId) => {
  const roadmap = await Roadmap.findOne({
    user: userId,
  }).lean();

  if (!roadmap) {
    throw new ApiError(404, "Roadmap not found");
  }

  return roadmap;
};

export const updateRoadmapStep = async (
  userId,
  stepId,
  stepData = {}
) => {
  if (!mongoose.Types.ObjectId.isValid(stepId)) {
    throw new ApiError(400, "Invalid roadmap step id");
  }

  const safeStepData = sanitizeData(
    stepData,
    STEP_FIELDS
  );

  if (Object.keys(safeStepData).length === 0) {
    throw new ApiError(
      400,
      "No valid roadmap step fields provided"
    );
  }

  const updateFields = {};

  Object.entries(safeStepData).forEach(
    ([field, value]) => {
      updateFields[`steps.$.${field}`] = value;
    }
  );

  const roadmap = await Roadmap.findOneAndUpdate(
    {
      user: userId,
      "steps._id": stepId,
    },
    {
      $set: updateFields,
    },
    // {
    //   new: true,
    //   runValidators: true,
    // }
    {
  returnDocument: "after",
  runValidators: true,
}
  );

  if (!roadmap) {
    throw new ApiError(404, "Roadmap step not found");
  }

  return roadmap;
};

export const deleteRoadmap = async (userId) => {
  const roadmap = await Roadmap.findOneAndDelete({
    user: userId,
  });

  if (!roadmap) {
    throw new ApiError(404, "Roadmap not found");
  }

  return {
    deleted: true,
    id: roadmap._id,
  };
};