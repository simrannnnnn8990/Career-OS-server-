import mongoose from "mongoose";

import Application from "../models/Application.js";
import ApiError from "../utils/ApiError.js";

const allowedApplicationFields = [
  "company",
  "role",
  "location",
  "jobType",
  "jobLink",
  "salary",
  "notes",
  "status",
  "skills",
  "appliedDate",
  "match",
];

const sanitizeApplicationData = (applicationData = {}) => {
  return allowedApplicationFields.reduce((sanitizedData, field) => {
    if (applicationData[field] !== undefined) {
      // sanitizedData[field] = applicationData[field];
      const value = applicationData[field];

sanitizedData[field] =
  typeof value === "string"
    ? value.trim()
    : value;
    }

    return sanitizedData;
  }, {});
};

const validateApplicationId = (applicationId) => {
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new ApiError(400, "Invalid application ID");
  }
};

export const createApplication = async (
  userId,
  applicationData
) => {
  const sanitizedData =
    sanitizeApplicationData(applicationData);

  const application = await Application.create({
    ...sanitizedData,
    user: userId,
  });

  return application;
};

export const getApplications = async (userId) => {
  const applications = await Application.find({
    user: userId,
  })
    .sort({
      createdAt: -1,
    })
    .lean();

  return applications;
};

export const getApplicationById = async (
  userId,
  applicationId
) => {
  validateApplicationId(applicationId);

  const application = await Application.findOne({
    _id: applicationId,
    user: userId,
  }).lean();

  if (!application) {
    throw new ApiError(404, "Application not found");
  }

  return application;
};

export const updateApplication = async (
  userId,
  applicationId,
  applicationData
) => {
  validateApplicationId(applicationId);

  const sanitizedData =
    sanitizeApplicationData(applicationData);

  if (Object.keys(sanitizedData).length === 0) {
    throw new ApiError(
      400,
      "No valid application fields provided"
    );
  }

  const application = await Application.findOneAndUpdate(
    {
      _id: applicationId,
      user: userId,
    },
    {
      $set: sanitizedData,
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

  if (!application) {
    throw new ApiError(404, "Application not found");
  }

  return application;
};

export const deleteApplication = async (
  userId,
  applicationId
) => {
  validateApplicationId(applicationId);

  const application = await Application.findOneAndDelete({
    _id: applicationId,
    user: userId,
  });

  if (!application) {
    throw new ApiError(404, "Application not found");
  }

  return application;
};