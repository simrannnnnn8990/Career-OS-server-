import genAI from "../config/gemini.js";
import ApiError from "../utils/ApiError.js";

export const parseResumeWithAI = async (resumeText) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new ApiError(500, "Gemini API key missing.");
  }

  const prompt = `
Extract resume information.

Return ONLY valid JSON.

{
 "fullName":"",
 "email":"",
 "phone":"",
 "location":"",
 "linkedIn":"",
 "summary":"",
 "education":{
   "degree":"",
   "college":"",
   "year":"",
   "cgpa":""
 },
 "skills":{
   "frontend":[],
   "backend":[],
   "database":[],
   "tools":[],
   "soft":[]
 },
 "experience":[],
 "projects":[]
}

Resume:

${resumeText}
`;

  const result = await genAI.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.1,
    },
  });

  return JSON.parse(result.text);
};