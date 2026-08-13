import genAI from "../config/gemini.js";
import ApiError from "../utils/ApiError.js";

const cleanJsonResponse = (text = "") => {
  const cleanedText = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleanedText);
};

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const generateWithRetry = async (prompt) => {
  const models = [
    "gemini-flash-latest",
];

  let lastError = null;

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(
          `[Gemini] Model: ${model} | Attempt: ${attempt}`
        );

        const result =
          await genAI.models.generateContent({
            model,
            contents: prompt,
            config: {
              temperature: 0.3,
              responseMimeType: "application/json",
            },
          });

        if (!result?.text) {
          throw new Error(
            "Gemini returned an empty response"
          );
        }

        return result;
      } catch (error) {
        lastError = error;

        console.error(
          `[Gemini] ${model} attempt ${attempt} failed:`,
          error?.message
        );

        const status =
          error?.status ||
          error?.statusCode ||
          error?.response?.status;

        // Retry only temporary availability/rate-limit errors
        if (
          status === 503 ||
          status === 429 ||
          status === 500
        ) {
          if (attempt < 2) {
            await sleep(1500 * attempt);
            continue;
          }

          break;
        }

        // Don't retry authentication / bad-request errors
        throw error;
      }
    }
  }

  throw lastError;
};

export const improveResumeWithAI = async ({
  resume,
  targetRole,
  jobDescription,
}) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new ApiError(
      500,
      "Gemini API key is not configured"
    );
  }

  if (!resume) {
    throw new ApiError(
      400,
      "Resume data is required"
    );
  }

  const prompt = `
You are an expert resume writer and ATS optimization specialist.

Improve the supplied resume for the target role.

Return only valid JSON.
Do not include markdown, code fences, headings, or explanations outside JSON.

Use this exact structure:

{
  "professionalSummary": "",
  "skills": [],
  "projects": [
    {
      "title": "",
      "description": "",
      "technologies": []
    }
  ],
  "experience": [
    {
      "role": "",
      "company": "",
      "description": ""
    }
  ],
  "improvements": []
}

Rules:
- Do not invent companies, degrees, projects, dates, skills, metrics, or achievements.
- Rewrite only the information already present in the resume.
- Use professional ATS-friendly language.
- Use strong action verbs.
- Keep the professional summary between 50 and 90 words.
- Keep project descriptions concise and achievement-focused.
- Keep experience descriptions clear and professional.
- Preserve original project titles, company names, and role names.
- Return skills as short strings.
- improvements must explain what was improved.
- Return valid parseable JSON only.

TARGET ROLE:
${targetRole?.trim() || "Not provided"}

JOB DESCRIPTION:
${jobDescription?.trim() || "Not provided"}

RESUME:
${JSON.stringify(resume)}
`;

  try {
    // const result = await genAI.models.generateContent({
    //   model: "gemini-flash-latest",
    //   contents: prompt,
    //   config: {
    //     temperature: 0.3,
    //     responseMimeType: "application/json",
    //   },
    // });

    const result = await generateWithRetry(prompt);

    const responseText = result.text;

    if (!responseText) {
      throw new Error("Gemini returned an empty response");
    }

    const improvedResume = cleanJsonResponse(responseText);

    return {
      professionalSummary:
        typeof improvedResume.professionalSummary === "string"
          ? improvedResume.professionalSummary.trim()
          : "",

      skills: Array.isArray(improvedResume.skills)
        ? improvedResume.skills
        : [],

      projects: Array.isArray(improvedResume.projects)
        ? improvedResume.projects.map((project) => ({
            title:
              typeof project?.title === "string"
                ? project.title.trim()
                : "",

            description:
              typeof project?.description === "string"
                ? project.description.trim()
                : "",

            technologies: Array.isArray(
              project?.technologies
            )
              ? project.technologies
              : [],
          }))
        : [],

      experience: Array.isArray(
        improvedResume.experience
      )
        ? improvedResume.experience.map((item) => ({
            role:
              typeof item?.role === "string"
                ? item.role.trim()
                : "",

            company:
              typeof item?.company === "string"
                ? item.company.trim()
                : "",

            description:
              typeof item?.description === "string"
                ? item.description.trim()
                : "",
          }))
        : [],

      improvements: Array.isArray(
        improvedResume.improvements
      )
        ? improvedResume.improvements
        : [],
    };
  } catch (error) {
  console.error("========== GEMINI IMPROVER ERROR ==========");
  console.error("Message:", error?.message);
  console.error("Status:", error?.status);
  console.error("Code:", error?.code);
  console.error("Details:", error?.errorDetails);
  console.error("Full error:", error);
  console.error("==========================================");

  if (error instanceof SyntaxError) {
    throw new ApiError(
      502,
      "Gemini returned an invalid JSON response"
    );
  }

  throw new ApiError(
    error?.status || 502,
    error?.message ||
      "AI resume improvement is temporarily unavailable"
  );
}
};