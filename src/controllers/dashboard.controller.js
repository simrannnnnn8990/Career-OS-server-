import ApiResponse from "../utils/ApiResponse.js";
import Resume from "../models/Resume.js";
import Application from "../models/Application.js";
import Skill from "../models/Skill.js";

const formatRelativeTime = (date) => {
  const difference = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hours ago`;
  if (days === 1) return "Yesterday";

  return `${days} days ago`;
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [resume, applications, skills] = await Promise.all([
      Resume.findOne({ user: userId }),
      Application.find({ user: userId })
        .sort({ updatedAt: -1 })
        .limit(5),
      Skill.find({ user: userId })
        .sort({ updatedAt: -1 })
        .limit(5),
    ]);

    const applicationCount =
      await Application.countDocuments({
        user: userId,
      });

    const allSkills = await Skill.find({
      user: userId,
    });

    const totalProgress = allSkills.reduce(
      (sum, skill) => sum + (skill.progress || 0),
      0
    );

    const averageSkill =
      allSkills.length > 0
        ? Math.round(totalProgress / allSkills.length)
        : 0;

    const activities = [];

    const startDate = new Date();

startDate.setHours(0, 0, 0, 0);
startDate.setDate(startDate.getDate() - 6);

const [weeklyApplications, weeklySkills] = await Promise.all([
  Application.find({
    user: userId,
    updatedAt: {
      $gte: startDate,
    },
  }).select("updatedAt"),

  Skill.find({
    user: userId,
    updatedAt: {
      $gte: startDate,
    },
  }).select("updatedAt"),
]);

const weeklyPerformance = Array.from(
  {
    length: 7,
  },
  (_, index) => {
    const dayStart = new Date(startDate);

    dayStart.setDate(startDate.getDate() + index);

    const dayEnd = new Date(dayStart);

    dayEnd.setHours(23, 59, 59, 999);

    const applicationActivity = weeklyApplications.filter(
      (application) => {
        const updatedAt = new Date(application.updatedAt);

        return updatedAt >= dayStart && updatedAt <= dayEnd;
      }
    ).length;

    const skillActivity = weeklySkills.filter((skill) => {
      const updatedAt = new Date(skill.updatedAt);

      return updatedAt >= dayStart && updatedAt <= dayEnd;
    }).length;

    const resumeActivity =
      resume?.updatedAt &&
      new Date(resume.updatedAt) >= dayStart &&
      new Date(resume.updatedAt) <= dayEnd
        ? 1
        : 0;

    return Math.min(
      100,
      applicationActivity * 20 +
        skillActivity * 15 +
        resumeActivity * 25
    );
  }
);

    if (resume?.updatedAt) {
      activities.push({
        id: `resume-${resume._id}`,
        type: "resume",
        title: "Resume updated",
        description: "Your resume was recently updated.",
        time: formatRelativeTime(resume.updatedAt),
        createdAt: resume.updatedAt,
      });
    }

    applications.forEach((application) => {
      activities.push({
        id: `application-${application._id}`,
        type: "application",
        title: "Application updated",
        description: `${application.role} at ${application.company}`,
        time: formatRelativeTime(application.updatedAt),
        createdAt: application.updatedAt,
      });
    });

    skills.forEach((skill) => {
      activities.push({
        id: `skill-${skill._id}`,
        type: "skill",
        title: "Skill progress updated",
        description: `${skill.name} is at ${skill.progress || 0}% progress.`,
        time: formatRelativeTime(skill.updatedAt),
        createdAt: skill.updatedAt,
      });
    });

    activities.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          resumeScore: resume?.atsScore || 0,
          careerHealth: Math.min(
            100,
            averageSkill + applicationCount
          ),
          applications: applicationCount,
          skillMatch: averageSkill,
          recentActivities: activities.slice(0, 5),
          weeklyPerformance,
        },
        "Dashboard loaded successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};