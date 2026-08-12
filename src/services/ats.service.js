// import ATSAnalysis from "../models/ATSAnalysis.js";
// import Resume from "../models/Resume.js";
// import ApiError from "../utils/ApiError.js";

// import { analyzeResumeWithAI } from "./aiAts.service.js";

// const normalizeText = (value = "") =>
//   String(value)
//     .toLowerCase()
//     .replace(/[^\w+#.-]/g, " ")
//     .replace(/\s+/g, " ")
//     .trim();

// const unique = (items = []) => [...new Set(items)];

// const extractJobKeywords = (jobDescription = "") => {
//   const normalizedJobDescription = normalizeText(jobDescription);

//   const keywordLibrary = [
//     "react",
//     "react.js",
//     "next.js",
//     "javascript",
//     "typescript",
//     "html",
//     "css",
//     "tailwind",
//     "redux",
//     "node",
//     "node.js",
//     "express",
//     "mongodb",
//     "mysql",
//     "postgresql",
//     "rest api",
//     "git",
//     "github",
//     "docker",
//     "aws",
//     "figma",
//     "responsive design",
//     "api integration",
//     "problem solving",
//     "communication",
//     "teamwork",
//   ];

//   return keywordLibrary.filter((keyword) =>
//     normalizedJobDescription.includes(keyword)
//   );
// };

// const hasActionWord = (text = "") => {
//   const actionWords = [
//     "built",
//     "developed",
//     "created",
//     "implemented",
//     "designed",
//     "improved",
//     "optimized",
//     "managed",
//     "delivered",
//     "integrated",
//     "launched",
//     "reduced",
//     "increased",
//     "automated",
//     "collaborated",
//   ];

//   const normalizedText = normalizeText(text);

//   return actionWords.some((word) =>
//     normalizedText.includes(word)
//   );
// };

// const hasMeasurableImpact = (text = "") => {
//   return /(\d+%|\d+\+|\d+\s?(users|clients|projects|hours|days|months|seconds|ms|x))/i.test(
//     text
//   );
// };

// export const analyzeResume = async ({
//   userId,
//   jobDescription = "",
// }) => {
//   const resume = await Resume.findOne({
//     user: userId,
//   });

//   if (!resume) {
//     throw new ApiError(404, "Resume not found");
//   }

//   const matchedKeywords = [];
//   const missingKeywords = [];
//   const strengths = [];
//   const suggestions = [];

//   const totalSkills = unique([
//     ...(resume.skills?.frontend || []),
//     ...(resume.skills?.backend || []),
//     ...(resume.skills?.database || []),
//     ...(resume.skills?.tools || []),
//     ...(resume.skills?.soft || []),
//   ]);

//   const validProjects = (resume.projects || []).filter(
//     (project) =>
//       project.title?.trim() ||
//       project.description?.trim()
//   );

//   const validExperience = (resume.experience || []).filter(
//     (experience) =>
//       experience.company?.trim() ||
//       experience.role?.trim()
//   );

//   const resumeText = normalizeText(
//     [
//       resume.fullName,
//       resume.email,
//       resume.phone,
//       resume.location,
//       resume.linkedIn,
//       resume.summary,
//       resume.education?.degree,
//       resume.education?.college,
//       ...totalSkills,
//       ...validProjects.flatMap((project) => [
//         project.title,
//         project.description,
//         project.techStack,
//         project.github,
//         project.live,
//       ]),
//       ...validExperience.flatMap((experience) => [
//         experience.company,
//         experience.role,
//         experience.duration,
//         experience.description,
//       ]),
//     ].join(" ")
//   );

//   let summaryScore = 0;
//   let skillsScore = 0;
//   let experienceScore = 0;
//   let projectsScore = 0;
//   let educationScore = 0;
//   let contactScore = 0;
//   let keywordScore = 0;

//   // Contact details
//   const contactFields = [
//     resume.fullName,
//     resume.email,
//     resume.phone,
//     resume.location,
//   ];

//   const completedContactFields = contactFields.filter(
//     (field) => field?.trim()
//   ).length;

//   contactScore = Math.round(
//     (completedContactFields / contactFields.length) * 100
//   );

//   if (completedContactFields === contactFields.length) {
//     strengths.push("Contact information is complete.");
//   } else {
//     suggestions.push(
//       "Complete your name, email, phone number, and location."
//     );
//   }

//   if (resume.linkedIn?.trim()) {
//     strengths.push("LinkedIn profile is included.");
//   } else {
//     suggestions.push(
//       "Add your LinkedIn profile URL for stronger credibility."
//     );
//   }

//   // Summary analysis
//   const summary = resume.summary?.trim() || "";
//   const summaryWordCount = summary
//     ? summary.split(/\s+/).length
//     : 0;

//   if (!summary) {
//     summaryScore = 20;
//     suggestions.push("Add a professional summary.");
//   } else if (summaryWordCount < 30) {
//     summaryScore = 55;
//     suggestions.push(
//       "Expand your summary to around 40–80 words."
//     );
//   } else if (summaryWordCount > 120) {
//     summaryScore = 70;
//     suggestions.push(
//       "Shorten your summary and keep it focused."
//     );
//   } else {
//     summaryScore = 90;
//     strengths.push(
//       "Professional summary has a good length."
//     );
//   }

//   if (hasActionWord(summary)) {
//     summaryScore = Math.min(summaryScore + 10, 100);
//     strengths.push(
//       "Summary uses strong action-oriented language."
//     );
//   } else if (summary) {
//     suggestions.push(
//       "Use stronger action words in your summary."
//     );
//   }

//   // Skills analysis
//   if (totalSkills.length === 0) {
//     skillsScore = 20;
//     suggestions.push("Add relevant technical skills.");
//   } else if (totalSkills.length < 5) {
//     skillsScore = 55;
//     suggestions.push(
//       "Add at least 5 relevant technical and soft skills."
//     );
//   } else if (totalSkills.length < 10) {
//     skillsScore = 80;
//     strengths.push("Good skill coverage.");
//   } else {
//     skillsScore = 95;
//     strengths.push(
//       "Strong and detailed skills section."
//     );
//   }

//   // Experience analysis
//   if (validExperience.length === 0) {
//     experienceScore = 35;
//     suggestions.push(
//       "Add internship, freelance, volunteer, or work experience."
//     );
//   } else {
//     experienceScore = 65;

//     const experienceWithDescriptions =
//       validExperience.filter(
//         (item) =>
//           item.description?.trim()?.length >= 40
//       );

//     if (
//       experienceWithDescriptions.length ===
//       validExperience.length
//     ) {
//       experienceScore += 15;
//       strengths.push(
//         "Experience entries contain useful descriptions."
//       );
//     } else {
//       suggestions.push(
//         "Add detailed descriptions to every experience entry."
//       );
//     }

//     const actionWordExperience =
//       validExperience.filter((item) =>
//         hasActionWord(item.description)
//       );

//     if (actionWordExperience.length > 0) {
//       experienceScore += 10;
//       strengths.push(
//         "Experience descriptions use action verbs."
//       );
//     } else {
//       suggestions.push(
//         "Start experience points with action verbs like developed, built, or improved."
//       );
//     }

//     const measurableExperience =
//       validExperience.filter((item) =>
//         hasMeasurableImpact(item.description)
//       );

//     if (measurableExperience.length > 0) {
//       experienceScore += 10;
//       strengths.push(
//         "Experience includes measurable impact."
//       );
//     } else {
//       suggestions.push(
//         "Add numbers or measurable results to your experience."
//       );
//     }

//     experienceScore = Math.min(
//       experienceScore,
//       100
//     );
//   }

//   // Projects analysis
//   if (validProjects.length === 0) {
//     projectsScore = 30;
//     suggestions.push("Add at least one project.");
//   } else {
//     projectsScore = 60;

//     const detailedProjects = validProjects.filter(
//       (project) =>
//         project.description?.trim()?.length >= 40
//     );

//     if (detailedProjects.length === validProjects.length) {
//       projectsScore += 15;
//       strengths.push(
//         "Projects include useful descriptions."
//       );
//     } else {
//       suggestions.push(
//         "Explain the problem, solution, and your contribution in each project."
//       );
//     }

//     const projectsWithTechStack =
//       validProjects.filter(
//         (project) => project.techStack?.trim()
//       );

//     if (
//       projectsWithTechStack.length ===
//       validProjects.length
//     ) {
//       projectsScore += 10;
//       strengths.push(
//         "Project technologies are clearly listed."
//       );
//     } else {
//       suggestions.push(
//         "Add a tech stack to every project."
//       );
//     }

//     const projectsWithLinks = validProjects.filter(
//       (project) =>
//         project.github?.trim() || project.live?.trim()
//     );

//     if (projectsWithLinks.length > 0) {
//       projectsScore += 10;
//       strengths.push(
//         "Project links improve credibility."
//       );
//     } else {
//       suggestions.push(
//         "Add GitHub or live links to your projects."
//       );
//     }

//     const measurableProjects = validProjects.filter(
//       (project) =>
//         hasMeasurableImpact(project.description)
//     );

//     if (measurableProjects.length > 0) {
//       projectsScore += 5;
//       strengths.push(
//         "Projects include measurable outcomes."
//       );
//     } else {
//       suggestions.push(
//         "Mention measurable project outcomes where possible."
//       );
//     }

//     projectsScore = Math.min(projectsScore, 100);
//   }

//   // Education analysis
//   const educationFields = [
//     resume.education?.degree,
//     resume.education?.college,
//     resume.education?.year,
//     resume.education?.cgpa,
//   ];

//   const completedEducationFields =
//     educationFields.filter((field) =>
//       field?.trim()
//     ).length;

//   educationScore = Math.round(
//     (completedEducationFields /
//       educationFields.length) *
//       100
//   );

//   if (completedEducationFields >= 3) {
//     strengths.push(
//       "Education section is well completed."
//     );
//   } else {
//     suggestions.push(
//       "Complete degree, college, year, and CGPA or percentage."
//     );
//   }

//   // Job description keyword matching
//   const jobKeywords = extractJobKeywords(
//     jobDescription
//   );

//   if (jobDescription.trim()) {
//     if (jobKeywords.length === 0) {
//       suggestions.push(
//         "The job description does not contain enough recognizable technical keywords."
//       );
//       keywordScore = 50;
//     } else {
//       jobKeywords.forEach((keyword) => {
//         if (resumeText.includes(keyword)) {
//           matchedKeywords.push(keyword);
//         } else {
//           missingKeywords.push(keyword);
//         }
//       });

//       keywordScore = Math.round(
//         (matchedKeywords.length /
//           jobKeywords.length) *
//           100
//       );

//       if (keywordScore >= 75) {
//         strengths.push(
//           "Resume matches most important job keywords."
//         );
//       } else {
//         suggestions.push(
//           "Add relevant missing keywords naturally across skills, projects, and experience."
//         );
//       }
//     }
//   } else {
//     keywordScore = 60;
//     suggestions.push(
//       "Paste a target job description for accurate keyword matching."
//     );
//   }

//   let aiAnalysis = null;

// try {
//   aiAnalysis = await analyzeResumeWithAI({
//     resume,
//     jobDescription,
//   });
// } catch (error) {
//   console.error(
//     "Gemini unavailable:",
//     error?.message || error
//   );

//   console.log(
//     "Falling back to rule-based analysis."
//   );
// }

//   const score = Math.min(
//     100,
//     Math.round(
//       summaryScore * 0.15 +
//         skillsScore * 0.2 +
//         experienceScore * 0.2 +
//         projectsScore * 0.2 +
//         educationScore * 0.1 +
//         contactScore * 0.05 +
//         keywordScore * 0.1
//     )
//   );

//   const analysis =
//     await ATSAnalysis.findOneAndUpdate(
//       {
//         user: userId,
//       },
//       {
//         user: userId,
//         resume: resume._id,
//         jobDescription,
//         score: aiAnalysis?.score || score,
//         matchedKeywords: unique(
//   aiAnalysis?.matchedKeywords?.length
//     ? aiAnalysis.matchedKeywords
//     : matchedKeywords
// ),
//         missingKeywords: unique(
//   aiAnalysis?.missingKeywords?.length
//     ? aiAnalysis.missingKeywords
//     : missingKeywords
// ),
//         strengths: unique(
//   aiAnalysis?.strengths?.length
//     ? aiAnalysis.strengths
//     : strengths
// ),
//         suggestions: unique(
//   aiAnalysis?.suggestions?.length
//     ? aiAnalysis.suggestions
//     : suggestions
// ),

//         sectionScores:
//   aiAnalysis?.sectionScores || {
//           summary: summaryScore,
//           skills: skillsScore,
//           experience: experienceScore,
//           projects: projectsScore,
//           education: educationScore,
//         },
//       },
//       {
//         upsert: true,
//         returnDocument: "after",
//         runValidators: true,
//       }
//     );

//   return analysis;
// };

// export const getLatestAnalysis = async (userId) => {
//   return ATSAnalysis.findOne({
//     user: userId,
//   }).sort({
//     updatedAt: -1,
//   });
// };

import ATSAnalysis from "../models/ATSAnalysis.js";
import Resume from "../models/Resume.js";
import ApiError from "../utils/ApiError.js";
import { analyzeResumeWithAI } from "./aiAts.service.js";

/* -------------------------------------------------------------------------- */
/*                                HELPERS                                     */
/* -------------------------------------------------------------------------- */

const normalizeText = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/[^\w+#.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const sanitizeInput = (value = "") =>
  String(value)
    .replace(/<script.*?>.*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[{}$`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const unique = (items = []) =>
  [...new Set(items.filter(Boolean))];

const withTimeout = (
  promise,
  ms = 15000,
  message = "AI request timed out"
) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error(message)),
        ms
      )
    ),
  ]);

const keywordLibrary = [
  "react",
  "react.js",
  "next.js",
  "javascript",
  "typescript",
  "html",
  "css",
  "tailwind",
  "redux",
  "node",
  "node.js",
  "express",
  "mongodb",
  "mysql",
  "postgresql",
  "rest api",
  "git",
  "github",
  "docker",
  "aws",
  "figma",
  "responsive design",
  "api integration",
  "problem solving",
  "communication",
  "teamwork",
];

const extractJobKeywords = (
  jobDescription = ""
) => {
  const text = normalizeText(
    sanitizeInput(jobDescription)
  );

  return keywordLibrary.filter((keyword) =>
    text.includes(normalizeText(keyword))
  );
};

const hasActionWord = (text = "") => {
  const actionWords = [
    "built",
    "developed",
    "created",
    "implemented",
    "designed",
    "optimized",
    "improved",
    "managed",
    "delivered",
    "integrated",
    "launched",
    "automated",
    "reduced",
    "increased",
    "collaborated",
  ];

  const normalized = normalizeText(text);

  return actionWords.some((word) =>
    normalized.includes(word)
  );
};

// const hasMeasurableImpact = (
//   text = ""
// ) => {
//   return /(\d+%|\d+\+|\d+\s?(users|clients|projects|hours|days|months|seconds|ms|x))/i.test(
//     text
//   );
// };

const hasMeasurableImpact = (text = "") => {
  return /(\d+%|\d+\s?(users|clients|projects|hours|days|months|seconds|ms|x))/i.test(
    text
  );
};

const validateResume = (resume) => {
  if (!resume) {
    throw new ApiError(
      404,
      "Resume not found."
    );
  }

  if (
    !resume.fullName ||
    !resume.email ||
    !resume.summary
  ) {
    throw new ApiError(
      400,
      "Resume is incomplete. Please complete your resume before analysis."
    );
  }
};

export const analyzeResume = async ({
  userId,
  jobDescription = "",
}) => {
  jobDescription = sanitizeInput(jobDescription);

  if (jobDescription.length > 5000) {
    throw new ApiError(
      400,
      "Job description is too long."
    );
  }

  const resume = await Resume.findOne({
    user: userId,
  });

  validateResume(resume);

  const matchedKeywords = [];
  const missingKeywords = [];
  const strengths = [];
  const suggestions = [];

  const totalSkills = unique([
    ...(resume.skills?.frontend || []),
    ...(resume.skills?.backend || []),
    ...(resume.skills?.database || []),
    ...(resume.skills?.tools || []),
    ...(resume.skills?.soft || []),
  ]);

  const validProjects = (resume.projects || []).filter(
    (project) =>
      project.title?.trim() ||
      project.description?.trim()
  );

  const validExperience = (
    resume.experience || []
  ).filter(
    (experience) =>
      experience.company?.trim() ||
      experience.role?.trim()
  );

  const resumeText = normalizeText(
    [
      resume.fullName,
      resume.email,
      resume.phone,
      resume.location,
      resume.linkedIn,
      resume.summary,

      resume.education?.degree,
      resume.education?.college,
      resume.education?.year,
      resume.education?.cgpa,

      ...totalSkills,

      ...validProjects.flatMap((project) => [
        project.title,
        project.description,
        project.techStack,
      ]),

      ...validExperience.flatMap((exp) => [
        exp.company,
        exp.role,
        exp.description,
      ]),
    ].join(" ")
  );

  let summaryScore = 0;
  let skillsScore = 0;
  let experienceScore = 0;
  let projectsScore = 0;
  let educationScore = 0;
  let contactScore = 0;
  let keywordScore = 0;

  /* ---------------------------------------------------------- */
  /* Contact Score                                               */
  /* ---------------------------------------------------------- */

  const contactFields = [
    resume.fullName,
    resume.email,
    resume.phone,
    resume.location,
    resume.linkedIn,
  ];

  const completedContact =
    contactFields.filter(Boolean).length;

  contactScore = Math.round(
    (completedContact /
      contactFields.length) *
      100
  );

  if (contactScore >= 80) {
    strengths.push(
      "Complete contact information."
    );
  } else {
    suggestions.push(
      "Complete all contact information including LinkedIn."
    );
  }

  /* ---------------------------------------------------------- */
  /* Summary Score                                               */
  /* ---------------------------------------------------------- */

  const summary = resume.summary?.trim() || "";

  const summaryWords = summary
    ? summary.split(/\s+/).length
    : 0;

  if (!summary) {
    summaryScore = 20;

    suggestions.push(
      "Add a professional summary."
    );
  } else if (summaryWords < 30) {
    summaryScore = 55;

    suggestions.push(
      "Expand your summary to 40-80 words."
    );
  } else if (summaryWords <= 120) {
    summaryScore = 90;

    strengths.push(
      "Professional summary has good length."
    );
  } else {
    summaryScore = 70;

    suggestions.push(
      "Reduce summary length."
    );
  }

  if (hasActionWord(summary)) {
    summaryScore = Math.min(
      summaryScore + 10,
      100
    );

    strengths.push(
      "Summary contains action verbs."
    );
  }

  /* ---------------------------------------------------------- */
  /* Skills Score                                                */
  /* ---------------------------------------------------------- */

  if (totalSkills.length === 0) {
    skillsScore = 20;

    suggestions.push(
      "Add technical skills."
    );
  } else if (totalSkills.length < 5) {
    skillsScore = 60;

    suggestions.push(
      "Add more relevant technical skills."
    );
  } else if (totalSkills.length < 10) {
    skillsScore = 80;

    strengths.push(
      "Good technical skills."
    );
  } else {
    skillsScore = 95;

    strengths.push(
      "Excellent skill coverage."
    );
  }

  /* ---------------------------------------------------------- */
  /* Experience Score                                            */
  /* ---------------------------------------------------------- */

  if (!validExperience.length) {
  experienceScore = 35;

  suggestions.push(
    "Add internship, freelance, volunteer, or work experience."
  );
} else {
    experienceScore = 60;

    validExperience.forEach((exp) => {
      if (
        exp.description &&
        exp.description.length >= 40
      ) {
        experienceScore += 10;
      }

      if (
        hasActionWord(exp.description)
      ) {
        experienceScore += 5;
      }

      if (
        hasMeasurableImpact(
          exp.description
        )
      ) {
        experienceScore += 5;
      }
    });

    experienceScore = Math.min(
      experienceScore,
      100
    );

    strengths.push(
      "Experience section is well written."
    );
  }
    /* ---------------------------------------------------------- */
  /* Projects Score                                              */
  /* ---------------------------------------------------------- */

  if (!validProjects.length) {
    projectsScore = 30;

    suggestions.push(
      "Add at least one project."
    );
  } else {
    projectsScore = 60;

    validProjects.forEach((project) => {
      if (
        project.description &&
        project.description.length >= 40
      ) {
        projectsScore += 10;
      }

      if (project.techStack?.trim()) {
        projectsScore += 10;
      }

      if (
        project.github?.trim() ||
        project.live?.trim()
      ) {
        projectsScore += 10;
      }

      if (
        hasMeasurableImpact(
          project.description
        )
      ) {
        projectsScore += 5;
      }
    });

    projectsScore = Math.min(
      projectsScore,
      100
    );

    strengths.push(
      "Projects section is strong."
    );
  }

  /* ---------------------------------------------------------- */
  /* Education Score                                             */
  /* ---------------------------------------------------------- */

  const educationFields = [
    resume.education?.degree,
    resume.education?.college,
    resume.education?.year,
    resume.education?.cgpa,
  ];

  educationScore = Math.round(
    (educationFields.filter(Boolean).length /
      educationFields.length) *
      100
  );

  if (educationScore >= 75) {
    strengths.push(
      "Education section is complete."
    );
  } else {
    suggestions.push(
      "Complete your education details."
    );
  }

  /* ---------------------------------------------------------- */
  /* Keyword Matching                                            */
  /* ---------------------------------------------------------- */

  const jobKeywords =
    extractJobKeywords(jobDescription);

  if (jobKeywords.length) {
    jobKeywords.forEach((keyword) => {
      if (resumeText.includes(keyword)) {
        matchedKeywords.push(keyword);
      } else {
        missingKeywords.push(keyword);
      }
    });

    keywordScore = Math.round(
      (matchedKeywords.length /
        jobKeywords.length) *
        100
    );

    if (keywordScore >= 75) {
      strengths.push(
        "Resume matches the job description well."
      );
    } else {
      suggestions.push(
        "Add missing keywords naturally in your resume."
      );
    }
  } else {
    keywordScore = 60;
  }

  /* ---------------------------------------------------------- */
  /* AI Analysis (Timeout Protected)                             */
  /* ---------------------------------------------------------- */

  let aiAnalysis = null;

  try {
    aiAnalysis = await withTimeout(
      analyzeResumeWithAI({
        resume,
        jobDescription,
      }),
      15000
    );
  } catch (error) {
    console.error(
      "Gemini failed:",
      error.message
    );
  }

  /* ---------------------------------------------------------- */
  /* Final ATS Score                                             */
  /* ---------------------------------------------------------- */

  const finalScore = Math.round(
    summaryScore * 0.15 +
      skillsScore * 0.20 +
      experienceScore * 0.20 +
      projectsScore * 0.20 +
      educationScore * 0.10 +
      contactScore * 0.05 +
      keywordScore * 0.10
  );

  /* ---------------------------------------------------------- */
  /* Save Analysis                                               */
  /* ---------------------------------------------------------- */

  const analysis =
    await ATSAnalysis.findOneAndUpdate(
      {
        user: userId,
      },
      {
        user: userId,
        resume: resume._id,
        jobDescription,

        // score:
        //   aiAnalysis?.score ||
        //   Math.min(finalScore, 100),

        score:
  typeof aiAnalysis?.score === "number"
    ? Math.min(Math.max(aiAnalysis.score, 0), 100)
    : Math.min(Math.max(finalScore, 0), 100),

        matchedKeywords: unique(
          aiAnalysis?.matchedKeywords?.length
            ? aiAnalysis.matchedKeywords
            : matchedKeywords
        ),

        missingKeywords: unique(
          aiAnalysis?.missingKeywords?.length
            ? aiAnalysis.missingKeywords
            : missingKeywords
        ),

        strengths: unique(
          aiAnalysis?.strengths?.length
            ? aiAnalysis.strengths
            : strengths
        ),

        suggestions: unique(
          aiAnalysis?.suggestions?.length
            ? aiAnalysis.suggestions
            : suggestions
        ),

        sectionScores: {
  summary:
    typeof aiAnalysis?.sectionScores?.summary === "number"
      ? aiAnalysis.sectionScores.summary
      : summaryScore,

  skills:
    typeof aiAnalysis?.sectionScores?.skills === "number"
      ? aiAnalysis.sectionScores.skills
      : skillsScore,

  experience:
    typeof aiAnalysis?.sectionScores?.experience === "number"
      ? aiAnalysis.sectionScores.experience
      : experienceScore,

  projects:
    typeof aiAnalysis?.sectionScores?.projects === "number"
      ? aiAnalysis.sectionScores.projects
      : projectsScore,

  education:
    typeof aiAnalysis?.sectionScores?.education === "number"
      ? aiAnalysis.sectionScores.education
      : educationScore,

  contact:
    typeof aiAnalysis?.sectionScores?.contact === "number"
      ? aiAnalysis.sectionScores.contact
      : contactScore,

  keywords:
    typeof aiAnalysis?.sectionScores?.keywords === "number"
      ? aiAnalysis.sectionScores.keywords
      : keywordScore,
},
      },
      // {
      //   upsert: true,
      //   new: true,
      //   runValidators: true,
      // }

      {
  upsert: true,
  returnDocument: "after",
  runValidators: true,
}
    );

  return analysis;
};

export const getLatestAnalysis = async (
  userId
) => {
  return ATSAnalysis.findOne({
    user: userId,
  }).sort({
    updatedAt: -1,
  });
};