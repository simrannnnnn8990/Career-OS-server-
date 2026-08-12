// import Resume from "../models/Resume.js";
// import ApiError from "../utils/ApiError.js";

// export const saveResume = async (userId, resumeData) => {
//   const resume = await Resume.findOneAndUpdate(
//     { user: userId },
//     {
//       ...resumeData,
//       user: userId,
//     },
//     {
//       returnDocument: "after",
//       upsert: true,
//       runValidators: true,
//     }
//   );

//   return resume;
// };

// export const getResume = async (userId) => {
//   const resume = await Resume.findOne({ user: userId });

//   if (!resume) {
//     throw new ApiError(404, "Resume not found");
//   }

//   return resume;
// };

// export const deleteResume = async (userId) => {
//   const resume = await Resume.findOneAndDelete({
//     user: userId,
//   });

//   if (!resume) {
//     throw new ApiError(404, "Resume not found");
//   }

//   return resume;
// };

import Resume from "../models/Resume.js";
import ApiError from "../utils/ApiError.js";

const ALLOWED_FIELDS = [
  "selectedTemplate",
  "fullName",
  "email",
  "phone",
  "location",
  "linkedIn",
  "summary",
  "education",
  "skills",
  "projects",
  "experience",
];

const sanitizeResumeData = (data = {}) => {
  return Object.fromEntries(
    Object.entries(data).filter(([key]) =>
      ALLOWED_FIELDS.includes(key)
    )
  );
};

export const saveResume = async (userId, resumeData = {}) => {
  const safeData = sanitizeResumeData(resumeData);

  const resume = await Resume.findOneAndUpdate(
  { user: userId },
  {
    $set: safeData,
    $setOnInsert: {
      user: userId,
    },
  },
  {
    returnDocument: "after",
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true,
  }
);

  return resume;
};

export const getResume = async (userId) => {
  let resume = await Resume.findOne({
    user: userId,
  });

  if (!resume) {
    resume = await Resume.create({
      user: userId,
    });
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