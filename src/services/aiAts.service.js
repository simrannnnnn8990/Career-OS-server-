// import genAI from "../config/gemini.js";
// import ApiError from "../utils/ApiError.js";

// const cleanJsonResponse = (text = "") => {
//   const cleanedText = text
//     .replace(/```json/gi, "")
//     .replace(/```/g, "")
//     .trim();

//   return JSON.parse(cleanedText);
// };

// const clampScore = (value) => {
//   return Math.min(
//     Math.max(Number(value) || 0, 0),
//     100
//   );
// };

// export const analyzeResumeWithAI = async ({
//   resume,
//   jobDescription,
// }) => {
//   if (!process.env.GEMINI_API_KEY) {
//     throw new ApiError(
//       500,
//       "Gemini API key is not configured"
//     );
//   }

//   const prompt = `
// You are an expert ATS resume reviewer.

// Analyze the supplied resume against the target job description.

// Return only valid JSON.
// Do not include markdown, explanation, headings, or code fences.

// Use this exact JSON structure:

// {
//   "score": 0,
//   "matchedKeywords": [],
//   "missingKeywords": [],
//   "strengths": [],
//   "suggestions": [],
//   "improvedSummary": "",
//   "sectionScores": {
//     "summary": 0,
//     "skills": 0,
//     "experience": 0,
//     "projects": 0,
//     "education": 0
//   }
// }

// Rules:
// - Every score must be between 0 and 100.
// - matchedKeywords and missingKeywords must contain short strings.
// - Give practical and personalized suggestions.
// - improvedSummary must contain 50 to 90 words.
// - Do not invent skills, experience, education, projects, metrics, or achievements.
// - Base the response only on the supplied resume and job description.
// - Return parseable JSON only.

// RESUME:
// ${JSON.stringify(resume)}

// JOB DESCRIPTION:
// ${jobDescription?.trim() || "No job description provided"}
// `;

//   try {
//     const result = await genAI.models.generateContent({
//       model: "gemini-3.5-flash",
//       contents: prompt,
//       config: {
//         temperature: 0.2,
//         responseMimeType: "application/json",
//       },
//     });

//     const responseText = result.text;

//     if (!responseText) {
//       throw new Error("Gemini returned an empty response");
//     }

//     const analysis = cleanJsonResponse(responseText);

//     return {
//       score: clampScore(analysis.score),

//       matchedKeywords: Array.isArray(
//         analysis.matchedKeywords
//       )
//         ? analysis.matchedKeywords
//         : [],

//       missingKeywords: Array.isArray(
//         analysis.missingKeywords
//       )
//         ? analysis.missingKeywords
//         : [],

//       strengths: Array.isArray(
//         analysis.strengths
//       )
//         ? analysis.strengths
//         : [],

//       suggestions: Array.isArray(
//         analysis.suggestions
//       )
//         ? analysis.suggestions
//         : [],

//       improvedSummary:
//         typeof analysis.improvedSummary === "string"
//           ? analysis.improvedSummary.trim()
//           : "",

//       sectionScores: {
//         summary: clampScore(
//           analysis.sectionScores?.summary
//         ),

//         skills: clampScore(
//           analysis.sectionScores?.skills
//         ),

//         experience: clampScore(
//           analysis.sectionScores?.experience
//         ),

//         projects: clampScore(
//           analysis.sectionScores?.projects
//         ),

//         education: clampScore(
//           analysis.sectionScores?.education
//         ),
//       },
//     };
//   } catch (error) {
//     console.error(
//       "Gemini ATS analysis error:",
//       error?.message || error
//     );

//     throw new ApiError(
//       502,
//       "AI analysis is temporarily unavailable"
//     );
//   }
// };


import genAI from "../config/gemini.js";
import ApiError from "../utils/ApiError.js";

/* -------------------------------------------------------------------------- */
/*                               CONFIGURATION                                */
/* -------------------------------------------------------------------------- */

const AI_TIMEOUT = 15000;
const MAX_RETRIES = 2;

/* -------------------------------------------------------------------------- */
/*                                  HELPERS                                   */
/* -------------------------------------------------------------------------- */

const withTimeout = (
  promise,
  timeout = AI_TIMEOUT
) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(
        () =>
          reject(
            new Error("Gemini request timed out.")
          ),
        timeout
      )
    ),
  ]);

const sanitizePromptInput = (
  value = ""
) => {
  return String(value)
    .replace(/<script.*?>.*?<\/script>/gis, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

const clampScore = (value) =>
  Math.min(
    Math.max(Number(value) || 0, 0),
    100
  );

const ensureArray = (value) =>
  Array.isArray(value)
    ? [...new Set(value.filter(Boolean))]
    : [];

const cleanJsonResponse = (
  text = ""
) => {
  try {
    const cleaned = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    return JSON.parse(cleaned);
  } catch {
    throw new ApiError(
      502,
      "Gemini returned invalid JSON."
    );
  }
};

const buildPrompt = ({
  resume,
  jobDescription,
}) => `
You are an ATS Resume Reviewer.

IMPORTANT RULES

- Return ONLY valid JSON.
- No markdown.
- No explanation.
- No code block.
- Never invent information.
- Never hallucinate experience.
- Never create fake projects.
- Never create fake achievements.
- Use ONLY supplied resume.

JSON FORMAT

{
 "score":0,
 "matchedKeywords":[],
 "missingKeywords":[],
 "strengths":[],
 "suggestions":[],
 "improvedSummary":"",
 "sectionScores":{
   "summary":0,
   "skills":0,
   "experience":0,
   "projects":0,
   "education":0
 }
}

Scoring Rules

- Score between 0-100
- Summary between 50-90 words
- Suggestions should be actionable
- Missing keywords should only come from Job Description
- Never generate fake keywords

Resume

${JSON.stringify(resume)}

Job Description

${
  sanitizePromptInput(
    jobDescription
  ) || "No Job Description"
}
`;

export const analyzeResumeWithAI = async ({
  resume,
  jobDescription,
}) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new ApiError(
      500,
      "Gemini API key is not configured."
    );
  }

  const prompt = buildPrompt({
    resume,
    jobDescription,
  });

  let lastError = null;

  for (
    let attempt = 1;
    attempt <= MAX_RETRIES;
    attempt++
  ) {
    try {
      const response = await withTimeout(
        genAI.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            // temperature: 0.15,
            // topP: 0.9,
            responseMimeType:
              "application/json",
          },
        })
      );

      const responseText =
        response?.text?.trim();

      if (!responseText) {
        throw new Error(
          "Empty AI response."
        );
      }

      const analysis =
        cleanJsonResponse(responseText);

      if (
        typeof analysis !== "object" ||
        analysis === null
      ) {
        throw new Error(
          "Invalid JSON structure."
        );
      }

      return {
        score: clampScore(
          analysis.score
        ),

        matchedKeywords:
          ensureArray(
            analysis.matchedKeywords
          ),

        missingKeywords:
          ensureArray(
            analysis.missingKeywords
          ),

        strengths: ensureArray(
          analysis.strengths
        ),

        suggestions: ensureArray(
          analysis.suggestions
        ),

        improvedSummary:
          typeof analysis.improvedSummary ===
          "string"
            ? analysis.improvedSummary
                .trim()
                .slice(0, 1200)
            : "",

        sectionScores: {
          summary: clampScore(
            analysis.sectionScores
              ?.summary
          ),

          skills: clampScore(
            analysis.sectionScores
              ?.skills
          ),

          experience:
            clampScore(
              analysis.sectionScores
                ?.experience
            ),

          projects: clampScore(
            analysis.sectionScores
              ?.projects
          ),

          education:
            clampScore(
              analysis.sectionScores
                ?.education
            ),
        },
      };
    } catch (error) {
      lastError = error;

      console.error(
        `[Gemini Attempt ${attempt}]`,
        error.message
      );

      if (attempt < MAX_RETRIES) {
        await new Promise((resolve) =>
          setTimeout(resolve, 1000)
        );
      }
    }
  }

  console.error(
    "Gemini ATS Analysis Failed:",
    lastError?.message
  );

  throw new ApiError(
    502,
    "AI analysis is temporarily unavailable. Please try again later."
  );
};