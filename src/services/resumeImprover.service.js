import genAI from "../config/gemini.js";
import ApiError from "../utils/ApiError.js";

export const improveResume = async (resume) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new ApiError(500, "Gemini API Key Missing");
  }

  const prompt = `
You are an expert Resume Writer.

Improve the resume.

Rules:
- Never invent experience.
- Never invent projects.
- Never invent education.
- Improve grammar.
- Improve ATS readability.
- Use action verbs.
- Keep achievements measurable if already present.
- Return ONLY valid JSON.

Format:

{
 "summary":"",
 "experience":[],
 "projects":[],
 "skills":{
   "frontend":[],
   "backend":[],
   "database":[],
   "tools":[],
   "soft":[]
 }
}

Resume:

${JSON.stringify(resume)}
`;

  const result = await genAI.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  return JSON.parse(result.text);
};