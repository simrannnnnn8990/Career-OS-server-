// import genAI from "../config/gemini.js";
// import ApiError from "../utils/ApiError.js";

// export const improveResume = async (
//   resume,
//   targetRole,
//   jobDescription
// ) => {
//   if (!process.env.GEMINI_API_KEY) {
//     throw new ApiError(500, "Gemini API Key Missing");
//   }

// const prompt = `
// You are an expert Resume Writer and ATS Resume Optimization Specialist.

// Your task is to improve the user's resume specifically for the target role and job description.

// Target Role:
// ${targetRole}

// Job Description:
// ${jobDescription || "No job description provided."}

// Rules:

// - Never invent experience.
// - Never invent projects.
// - Never invent education.
// - Never invent companies.
// - Never invent achievements.
// - Never invent metrics or numbers.
// - Improve grammar and clarity.
// - Improve ATS readability.
// - Use strong action verbs where appropriate.
// - Make the resume relevant to the target role.
// - Extract relevant skills from the job description only when they are already supported by the resume.
// - Do not add skills that the user does not actually have.
// - Keep existing facts accurate.
// - Make project descriptions more professional without changing their meaning.
// - Improve experience descriptions without creating fake responsibilities.
// - Return ONLY valid JSON.
// - Do not use markdown.
// - Do not add explanations outside JSON.

// Return exactly this structure:

// {
//   "professionalSummary": "",
//   "skills": [],
//   "projects": [],
//   "experience": [],
//   "improvements": []
// }

// For projects use:

// {
//   "title": "",
//   "description": "",
//   "technologies": []
// }

// For experience use:

// {
//   "company": "",
//   "role": "",
//   "duration": "",
//   "description": ""
// }

// Resume:

// ${JSON.stringify(resume)}
// `;

//   const result = await genAI.models.generateContent({
//     // model: "gemini-2.5-flash",
//     model: "gemini-flash-latest",
//     contents: prompt,
//     config: {
//       responseMimeType: "application/json",
//       temperature: 0.2,
//     },
//   });

//   return JSON.parse(result.text);
// };