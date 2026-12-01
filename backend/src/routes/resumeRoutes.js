
const express = require("express");

const upload = require("../middleware/uploadMiddleware");

const {
  uploadResume,
  getAllResumes,
  getResumeById,
  deleteResume,
  analyzeResume,
  matchResumeToJob,
} = require("../controllers/resumeController");

const router = express.Router();

// Get all resumes
router.get("/", getAllResumes);

// Upload a resume
router.post("/upload", upload.single("resume"), uploadResume);

// Analyze a resume using the AI service
router.post("/:id/analyze", analyzeResume);

// Match an existing resume against a job description
router.post("/:id/match-job", matchResumeToJob);

// Get a specific resume
router.get("/:id", getResumeById);

// Delete a resume
router.delete("/:id", deleteResume);

module.exports = router;
