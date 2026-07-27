import genAI from "../config/gemini.js";
import ApiError from "../utils/ApiError.js";

const cleanJsonResponse = (text = "") => {
  const cleanedText = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleanedText);
};

const clampScore = (value) => {
  return Math.min(
    Math.max(Number(value) || 0, 0),
    100
  );
};

export const analyzeResumeWithAI = async ({
  resume,
  jobDescription,
}) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new ApiError(
      500,
      "Gemini API key is not configured"
    );
  }

  const prompt = `
You are an expert ATS resume reviewer.

Analyze the supplied resume against the target job description.

Return only valid JSON.
Do not include markdown, explanation, headings, or code fences.

Use this exact JSON structure:

{
  "score": 0,
  "matchedKeywords": [],
  "missingKeywords": [],
  "strengths": [],
  "suggestions": [],
  "improvedSummary": "",
  "sectionScores": {
    "summary": 0,
    "skills": 0,
    "experience": 0,
    "projects": 0,
    "education": 0
  }
}

Rules:
- Every score must be between 0 and 100.
- matchedKeywords and missingKeywords must contain short strings.
- Give practical and personalized suggestions.
- improvedSummary must contain 50 to 90 words.
- Do not invent skills, experience, education, projects, metrics, or achievements.
- Base the response only on the supplied resume and job description.
- Return parseable JSON only.

RESUME:
${JSON.stringify(resume)}

JOB DESCRIPTION:
${jobDescription?.trim() || "No job description provided"}
`;

  try {
    const result = await genAI.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    });

    const responseText = result.text;

    if (!responseText) {
      throw new Error("Gemini returned an empty response");
    }

    const analysis = cleanJsonResponse(responseText);

    return {
      score: clampScore(analysis.score),

      matchedKeywords: Array.isArray(
        analysis.matchedKeywords
      )
        ? analysis.matchedKeywords
        : [],

      missingKeywords: Array.isArray(
        analysis.missingKeywords
      )
        ? analysis.missingKeywords
        : [],

      strengths: Array.isArray(
        analysis.strengths
      )
        ? analysis.strengths
        : [],

      suggestions: Array.isArray(
        analysis.suggestions
      )
        ? analysis.suggestions
        : [],

      improvedSummary:
        typeof analysis.improvedSummary === "string"
          ? analysis.improvedSummary.trim()
          : "",

      sectionScores: {
        summary: clampScore(
          analysis.sectionScores?.summary
        ),

        skills: clampScore(
          analysis.sectionScores?.skills
        ),

        experience: clampScore(
          analysis.sectionScores?.experience
        ),

        projects: clampScore(
          analysis.sectionScores?.projects
        ),

        education: clampScore(
          analysis.sectionScores?.education
        ),
      },
    };
  } catch (error) {
    console.error(
      "Gemini ATS analysis error:",
      error?.message || error
    );

    throw new ApiError(
      502,
      "AI analysis is temporarily unavailable"
    );
  }
};