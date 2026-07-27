import {
  createSkill,
  deleteSkill,
  getSkills,
  updateSkill,
} from "../services/skill.service.js";

import ApiResponse from "../utils/ApiResponse.js";

export const createSkillController = async (
  req,
  res,
  next
) => {
  try {
    const skill = await createSkill(
      req.user._id,
      req.body || {}
    );

    return res.status(201).json(
      new ApiResponse(
        201,
        skill,
        "Skill added successfully"
      )
    );
  } catch (error) {
    return next(error);
  }
};

export const getSkillsController = async (
  req,
  res,
  next
) => {
  try {
    const skills = await getSkills(req.user._id);

    return res.status(200).json(
      new ApiResponse(
        200,
        skills,
        "Skills fetched successfully"
      )
    );
  } catch (error) {
    return next(error);
  }
};

export const updateSkillController = async (
  req,
  res,
  next
) => {
  try {
    const skill = await updateSkill(
      req.user._id,
      req.params.id,
      req.body || {}
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        skill,
        "Skill updated successfully"
      )
    );
  } catch (error) {
    return next(error);
  }
};

export const deleteSkillController = async (
  req,
  res,
  next
) => {
  try {
    const result = await deleteSkill(
      req.user._id,
      req.params.id
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Skill deleted successfully"
      )
    );
  } catch (error) {
    return next(error);
  }
};