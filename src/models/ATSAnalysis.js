import mongoose from "mongoose";

const atsAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },

    jobDescription: {
      type: String,
      trim: true,
      default: "",
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    matchedKeywords: {
      type: [String],
      default: [],
    },

    missingKeywords: {
      type: [String],
      default: [],
    },

    strengths: {
      type: [String],
      default: [],
    },

    suggestions: {
      type: [String],
      default: [],
    },

    sectionScores: {
      summary: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      skills: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      experience: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      

      projects: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      education: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      contact: {
  type: Number,
  min: 0,
  max: 100,
  default: 0,
},

keywords: {
  type: Number,
  min: 0,
  max: 100,
  default: 0,
},
    },
  },
  {
    timestamps: true,
  }
);

const ATSAnalysis = mongoose.model(
  "ATSAnalysis",
  atsAnalysisSchema
);

export default ATSAnalysis;