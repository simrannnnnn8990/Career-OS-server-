import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import errorHandler from "./middleware/error.middleware.js";
import resumeRoutes from "./routes/resume.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import skillRoutes from "./routes/skill.routes.js";
import roadmapRoutes from "./routes/roadmap.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import passwordRoutes from "./routes/password.routes.js";
import notFound from "./middleware/notFound.middleware.js";
import atsRoutes from "./routes/ats.routes.js";
import aiResumeRoutes from "./routes/aiResume.routes.js";
import resumeUploadRoutes from "./routes/resumeUpload.routes.js";
import coverLetterRoutes from "./routes/coverLetter.routes.js";
import resumeImproverRoutes from "./routes/resumeImprover.routes.js";

const app = express();

// app.use(cors());
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Postman, server-to-server aur direct requests allow karega
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/auth", passwordRoutes);

app.use("/api/resume", resumeRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/roadmap", roadmapRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ats", atsRoutes);
app.use("/api/ai-resume", aiResumeRoutes);
app.use(
  "/api/v1/resume-upload",
  resumeUploadRoutes
);
app.use(
  "/api/v1/cover-letter",
  coverLetterRoutes
);
app.use(
  "/api/v1/resume-improver",
  resumeImproverRoutes
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "CareerOS Backend Running 🚀",
  });
});
app.use(notFound);
app.use(errorHandler);

export default app;