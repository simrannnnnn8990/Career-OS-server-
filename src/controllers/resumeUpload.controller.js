import { parseResume } from "../services/resumeParser.service.js";
import { parseResumeWithAI } from "../services/aiResumeParser.service.js";
import ApiResponse from "../utils/ApiResponse.js";

export const uploadResumeController = async (
  req,
  res,
  next
) => {
  try {
    const text = await parseResume(req.file);

    const parsedResume =
      await parseResumeWithAI(text);

    return res.json(
      new ApiResponse(
        200,
        parsedResume,
        "Resume parsed successfully."
      )
    );
  } catch (err) {
    next(err);
  }
};