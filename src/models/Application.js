import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },

    role: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    jobType: {
      type: String,
      trim: true,
      default: "",
    },

    jobLink: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator(value) {
          if (!value) return true;

          return /^https?:\/\/.+/i.test(value);
        },
        message: "Invalid job link",
      },
    },

    salary: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "Applied",
        "Assessment",
        "Interview",
        "HR Round",
        "Offer",
        "Rejected",
      ],
      default: "Applied",
      trim: true,
    },

    appliedDate: {
      type: Date,
      default: Date.now,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
      set: (skills) => {
        if (!Array.isArray(skills)) {
          return [];
        }

        return [
          ...new Set(
            skills
              .map((skill) =>
                String(skill || "").trim()
              )
              .filter(Boolean)
          ),
        ];
      },
    },

    match: {
      type: Number,
      min: [0, "Resume match cannot be below 0"],
      max: [100, "Resume match cannot exceed 100"],
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({
  user: 1,
  createdAt: -1,
});

applicationSchema.index({
  user: 1,
  status: 1,
});

applicationSchema.index({
  user: 1,
  company: 1,
});

const Application =
  mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);

export default Application;