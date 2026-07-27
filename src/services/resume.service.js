import Resume from "../models/Resume.js";
import ApiError from "../utils/ApiError.js";

export const saveResume = async (userId, resumeData) => {
  const resume = await Resume.findOneAndUpdate(
    { user: userId },
    {
      ...resumeData,
      user: userId,
    },
    {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
    }
  );

  return resume;
};

export const getResume = async (userId) => {
  const resume = await Resume.findOne({ user: userId });

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  return resume;
};

export const deleteResume = async (userId) => {
  const resume = await Resume.findOneAndDelete({
    user: userId,
  });

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  return resume;
};