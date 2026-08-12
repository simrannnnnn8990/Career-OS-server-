import mongoose from "mongoose";

const educationSchema = new mongoose.Schema(
  {
    degree: {
      type: String,
      trim: true,
      default: "",
    },
    college: {
      type: String,
      trim: true,
      default: "",
    },
    year: {
      type: String,
      trim: true,
      default: "",
    },
    cgpa: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    _id: false,
  }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    techStack: {
      type: String,
      trim: true,
      default: "",
    },
    github: {
      type: String,
      trim: true,
      default: "",
    },
    live: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    _id: false,
  }
);

const experienceSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      trim: true,
      default: "",
    },
    role: {
      type: String,
      trim: true,
      default: "",
    },
    duration: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    _id: false,
  }
);

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    selectedTemplate: {
  type: String,
  enum: [
    "modern",
    "professional",
    "minimal",
    "creative",
    "executive",
  ],
  default: "modern",
},

    fullName: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    linkedIn: {
      type: String,
      trim: true,
      default: "",
    },

    summary: {
      type: String,
      trim: true,
      default: "",
    },

    education: {
      type: educationSchema,
      default: () => ({}),
    },

    skills: {
      frontend: {
        type: [String],
        default: [],
      },
      backend: {
        type: [String],
        default: [],
      },
      database: {
        type: [String],
        default: [],
      },
      tools: {
        type: [String],
        default: [],
      },
      soft: {
        type: [String],
        default: [],
      },
    },

    projects: {
      type: [projectSchema],
      default: [],
    },

    experience: {
      type: [experienceSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// const Resume = mongoose.model("Resume", resumeSchema);
const Resume =
  mongoose.models.Resume ||
  mongoose.model("Resume", resumeSchema);

export default Resume;