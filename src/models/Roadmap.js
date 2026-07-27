import mongoose from "mongoose";

const roadmapStepSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Step title is required"],
      trim: true,
      minlength: [2, "Step title must be at least 2 characters"],
      maxlength: [100, "Step title cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [
        500,
        "Step description cannot exceed 500 characters",
      ],
      default: "",
    },

    duration: {
      type: String,
      trim: true,
      maxlength: [50, "Duration cannot exceed 50 characters"],
      default: "",
    },

    status: {
      type: String,
      enum: {
        values: ["Pending", "In Progress", "Completed"],
        message: "Invalid roadmap step status",
      },
      default: "Pending",
    },

    progress: {
      type: Number,
      min: [0, "Progress cannot be less than 0"],
      max: [100, "Progress cannot exceed 100"],
      default: 0,
      set: (value) => {
        const progress = Number(value);

        if (Number.isNaN(progress)) {
          return 0;
        }

        return Math.min(100, Math.max(0, progress));
      },
    },

    skills: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: [
            50,
            "Skill name cannot exceed 50 characters",
          ],
        },
      ],
      default: [],
      set: (skills) =>
        Array.isArray(skills)
          ? [
              ...new Set(
                skills
                  .map((skill) => String(skill).trim())
                  .filter(Boolean)
              ),
            ]
          : [],
    },
  },
  {
    _id: true,
  }
);

const roadmapSchema = new mongoose.Schema(
  {
    user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: [true, "User is required"],
},

    goal: {
      type: String,
      trim: true,
      minlength: [2, "Goal must be at least 2 characters"],
      maxlength: [100, "Goal cannot exceed 100 characters"],
      default: "Frontend Developer",
    },

    steps: {
      type: [roadmapStepSchema],
      default: [],
      validate: {
        validator: (steps) =>
          Array.isArray(steps) && steps.length <= 50,
        message: "Roadmap cannot contain more than 50 steps",
      },
    },
  },
  {
    timestamps: true,
  }
);

roadmapSchema.index({ user: 1 }, { unique: true });

const Roadmap =
  mongoose.models.Roadmap ||
  mongoose.model("Roadmap", roadmapSchema);

export default Roadmap;