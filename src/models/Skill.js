import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

   name: {
  type: String,
  required: [true, "Skill name is required"],
  trim: true,
  lowercase: true,
  minlength: 2,
  maxlength: 60,
},

    category: {
      type: String,
      required: [true, "Skill category is required"],
      trim: true,
    },

    level: {
  type: String,
  enum: [
    "Beginner",
    "Intermediate",
    "Advanced",
    "Expert",
  ],
  default: "Beginner",
},

   progress: {
  type: Number,
  default: 0,
  min: 0,
  max: 100,
  set: (value) =>
    Math.min(100, Math.max(0, Number(value) || 0)),
},

    status: {
      type: String,
      enum: ["Learning", "Practicing", "Completed"],
      default: "Learning",
    },

   notes: {
  type: String,
  trim: true,
  maxlength: 300,
  default: "",
},
  },
  {
    timestamps: true,
  }
);

skillSchema.index(
  {
    user: 1,
    name: 1,
  },
  {
    unique: true,
  }
);
skillSchema.index({
  user: 1,
  category: 1,
});

skillSchema.index({
  user: 1,
  level: 1,
});

skillSchema.index({
  user: 1,
  createdAt: -1,
});

const Skill =
  mongoose.models.Skill ||
  mongoose.model("Skill", skillSchema);

export default Skill;