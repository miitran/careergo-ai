
const mongoose = require("mongoose");

const resumeAnalysisSchema = new mongoose.Schema(
  {
    overall_score: {
      type: Number,
      min: 0,
      max: 100,
    },

    summary: {
      type: String,
      trim: true,
    },

    technical_skills: {
      type: [String],
      default: [],
    },

    soft_skills: {
      type: [String],
      default: [],
    },

    strengths: {
      type: [String],
      default: [],
    },

    weaknesses: {
      type: [String],
      default: [],
    },

    recommendations: {
      type: [String],
      default: [],
    },
  },
  {
    _id: false,
  }
);

const resumeSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true,
      trim: true,
    },

    fileName: {
      type: String,
      required: true,
      unique: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    mimeType: {
      type: String,
      required: true,
      default: "application/pdf",
    },

    size: {
      type: Number,
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },

    analysisStatus: {
      type: String,
      enum: ["not_started", "processing", "completed", "failed"],
      default: "not_started",
    },

    analysis: {
      type: resumeAnalysisSchema,
      default: null,
    },

    analyzedAt: {
      type: Date,
      default: null,
    },

    analysisError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Resume", resumeSchema);
