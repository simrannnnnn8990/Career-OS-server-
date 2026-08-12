import genAI from "../config/gemini.js";
import ApiError from "../utils/ApiError.js";

export const generateCoverLetter = async ({
  resume,
  company,
  jobTitle,
  jobDescription,
  tone = "Professional",
}) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new ApiError(
      500,
      "Gemini API Key Missing"
    );
  }

  const prompt = `
You are an expert HR recruiter.

Write a professional cover letter.

Rules

- 250-350 words
- Use only resume information
- Never invent skills
- Never invent experience
- Keep ATS Friendly
- Tone: ${tone}

Candidate Resume

${JSON.stringify(resume)}

Company

${company}

Job Title

${jobTitle}

Job Description

${jobDescription}

Return only the cover letter text.
`;

  const result =
    await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.4,
      },
    });

  return result.text.trim();
};