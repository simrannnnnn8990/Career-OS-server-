import mongoose from "mongoose";
import Skill from "../models/Skill.js";
import ApiError from "../utils/ApiError.js";

const allowedFields = [
  "name",
  "category",
  "level",
  "progress",
  "status",
  "notes",
];

const sanitizeSkillData = (data = {}) => {
  const sanitized = {};

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(data, field)
    ) {
      sanitized[field] = data[field];
    }
  }

  if (typeof sanitized.name === "string") {
    sanitized.name = sanitized.name.trim();
  }

  if (typeof sanitized.category === "string") {
    sanitized.category = sanitized.category.trim();
  }

  if (typeof sanitized.notes === "string") {
    sanitized.notes = sanitized.notes.trim();
  }

  return sanitized;
};

export const createSkill = async (
  userId,
  skillData = {}
) => {
  const data = sanitizeSkillData(skillData);

  if (!data.name) {
    throw new ApiError(
      400,
      "Skill name is required"
    );
  }

  if (!data.category) {
    throw new ApiError(
      400,
      "Skill category is required"
    );
  }

  const existingSkill = await Skill.findOne({
    user: userId,
    name: data.name,
  }).lean();

  if (existingSkill) {
    throw new ApiError(
      400,
      "Skill already exists"
    );
  }

  return Skill.create({
    ...data,
    user: userId,
  });
};

export const getSkills = async (userId) => {
  return Skill.find({
    user: userId,
  })
    .sort({
      createdAt: -1,
    })
    .lean();
};

export const updateSkill = async (
  userId,
  skillId,
  skillData = {}
) => {
  if (!mongoose.Types.ObjectId.isValid(skillId)) {
    throw new ApiError(
      400,
      "Invalid skill ID"
    );
  }

  const data = sanitizeSkillData(skillData);

  if (Object.keys(data).length === 0) {
    throw new ApiError(
      400,
      "No valid fields to update"
    );
  }

  if (data.name) {
    const existingSkill = await Skill.findOne({
      user: userId,
      name: data.name,
      _id: {
        $ne: skillId,
      },
    }).lean();

    if (existingSkill) {
      throw new ApiError(
        400,
        "Skill with this name already exists"
      );
    }
  }

  const skill = await Skill.findOneAndUpdate(
    {
      _id: skillId,
      user: userId,
    },
    {
      $set: data,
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

  if (!skill) {
    throw new ApiError(
      404,
      "Skill not found"
    );
  }

  return skill;
};

export const deleteSkill = async (
  userId,
  skillId
) => {
  if (!mongoose.Types.ObjectId.isValid(skillId)) {
    throw new ApiError(
      400,
      "Invalid skill ID"
    );
  }

  const skill = await Skill.findOneAndDelete({
    _id: skillId,
    user: userId,
  });

  if (!skill) {
    throw new ApiError(
      404,
      "Skill not found"
    );
  }

  return {
    deleted: true,
    id: skillId,
  };
};