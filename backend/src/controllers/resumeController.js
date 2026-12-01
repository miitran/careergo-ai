
const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");
const mongoose = require("mongoose");

const Resume = require("../models/Resume");

// --------------------------------------------------
// Helper: Parse AI service responses
// --------------------------------------------------

const parseServiceResponse = async (response, step) => {
  const responseText = await response.text();

  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error(
      `${step}: AI service returned invalid JSON. ` +
      `HTTP ${response.status}. ` +
      responseText.slice(0, 300)
    );
  }

  if (!response.ok) {
    throw new Error(
      result.detail ||
      result.message ||
      `${step}: AI service returned HTTP ${response.status}.`
    );
  }

  return result;
};

// --------------------------------------------------
// 1. Upload a resume
// --------------------------------------------------

const uploadResume = async (req, res, next) => {
  let filePath;
  let fileSaved = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF file.",
      });
    }

    const pdfSignature = req.file.buffer
      .subarray(0, 5)
      .toString();

    if (pdfSignature !== "%PDF-") {
      return res.status(400).json({
        success: false,
        message: "The uploaded file is not a valid PDF.",
      });
    }

    const fileName = `${randomUUID()}.pdf`;

    const uploadDirectory = path.join(
      __dirname,
      "../../uploads"
    );

    filePath = path.join(uploadDirectory, fileName);

    await fs.mkdir(uploadDirectory, { recursive: true });

    await fs.writeFile(filePath, req.file.buffer, {
      flag: "wx",
    });

    fileSaved = true;

    const resume = await Resume.create({
      originalName: req.file.originalname,
      fileName,
      filePath,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    return res.status(201).json({
      success: true,
      message: "Resume uploaded and saved successfully.",
      resume: {
        id: resume._id,
        originalName: resume.originalName,
        fileName: resume.fileName,
        size: resume.size,
        mimeType: resume.mimeType,
        uploadedAt: resume.uploadedAt,
        analysisStatus: resume.analysisStatus,
      },
    });
  } catch (error) {
    if (fileSaved && filePath) {
      try {
        await fs.unlink(filePath);
      } catch (cleanupError) {
        console.error(
          "File cleanup failed:",
          cleanupError.message
        );
      }
    }

    next(error);
  }
};

// --------------------------------------------------
// 2. Get all resumes
// --------------------------------------------------

const getAllResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find()
      .select("-filePath")
      .sort({ uploadedAt: -1 });

    return res.status(200).json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// 3. Get a single resume
// --------------------------------------------------

const getResumeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID.",
      });
    }

    const resume = await Resume.findById(id)
      .select("-filePath");

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    return res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    next(error);
  }
};

// --------------------------------------------------
// 4. Process resume analysis in the background
// --------------------------------------------------

const processResumeAnalysis = async (resumeId) => {
  let currentStep = "Loading resume from MongoDB";

  const delay = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  // Retry only connection-level failures.
  const fetchWithRetry = async ({
    url,
    optionsFactory,
    step,
    timeoutMs,
    maxAttempts = 1,
  }) => {
    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        console.log(
          `${step}: attempt ${attempt}/${maxAttempts}`
        );

        const options = optionsFactory();

        return await fetch(url, {
          ...options,
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (error) {
        lastError = error;

        console.error(`${step} connection error:`, {
          message: error.message,
          cause: error.cause?.message,
          code: error.cause?.code,
          attempt,
        });

        if (attempt < maxAttempts) {
          await delay(attempt * 2000);
        }
      }
    }

    const reason =
      lastError?.cause?.message ||
      lastError?.message ||
      "Unknown connection error";

    throw new Error(
      `${step} connection failed after ${maxAttempts} attempts: ${reason}`,
      { cause: lastError }
    );
  };

  try {
    const resume = await Resume.findById(resumeId);

    if (
      !resume ||
      resume.analysisStatus !== "processing"
    ) {
      return;
    }

    const aiServiceUrl = (
      process.env.AI_SERVICE_URL ||
      "http://127.0.0.1:8000"
    ).replace(/\/+$/, "");

    console.log(
      `Background analysis started: ${resume.originalName}`
    );

    // Step 1: Read the uploaded PDF.
    currentStep = "Reading uploaded PDF";

    const pdfBuffer = await fs.readFile(resume.filePath);

    // Step 2: Extract resume text.
    currentStep = "PDF extraction";

    const extractionResponse = await fetchWithRetry({
      url: `${aiServiceUrl}/extract-resume`,

      optionsFactory: () => {
        const formData = new FormData();

        formData.append(
          "resume",
          new Blob([pdfBuffer], {
            type: "application/pdf",
          }),
          resume.originalName
        );

        return {
          method: "POST",
          body: formData,
        };
      },

      step: "PDF extraction service",
      timeoutMs: 60000,
      maxAttempts: 3,
    });

    const extractionResult = await parseServiceResponse(
      extractionResponse,
      "PDF extraction"
    );

    const resumeText = extractionResult.extracted_text;

    if (!resumeText || !resumeText.trim()) {
      throw new Error(
        "No readable text found in the resume."
      );
    }

    console.log(
      `Resume extraction completed: ${resume.originalName}`
    );

    console.log(
      `Extracted characters: ${resumeText.length}`
    );

    // Step 3: Analyze resume using Ollama.
    currentStep = "AI resume analysis";

    console.log(
      `Sending resume to AI service: ${resume.originalName}`
    );

    const analysisResponse = await fetchWithRetry({
      url: `${aiServiceUrl}/analyze-resume`,

      optionsFactory: () => ({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resume_text: resumeText,
        }),
      }),

      step: "AI analysis service",
      timeoutMs: 900000,
      maxAttempts: 1,
    });

    const analysisResult = await parseServiceResponse(
      analysisResponse,
      "AI resume analysis"
    );

    if (
      !analysisResult.analysis ||
      typeof analysisResult.analysis !== "object"
    ) {
      throw new Error(
        "The AI service returned an invalid analysis."
      );
    }

    // Step 4: Save the analysis in MongoDB.
    currentStep = "Saving analysis to MongoDB";

    resume.analysis = analysisResult.analysis;
    resume.analysisStatus = "completed";
    resume.analyzedAt = new Date();
    resume.analysisError = null;

    await resume.save();

    console.log(
      `Background analysis completed: ${resume.originalName}`
    );

  } catch (error) {
    const detailedError =
      `${currentStep}: ${error.message}`;

    console.error(
      "Background resume analysis error:",
      detailedError
    );

    if (error.cause) {
      console.error(
        "Underlying error:",
        error.cause
      );
    }

    try {
      await Resume.findByIdAndUpdate(resumeId, {
        $set: {
          analysisStatus: "failed",
          analysisError: detailedError,
        },
      });
    } catch (databaseError) {
      console.error(
        "Failed to save analysis failure status:",
        databaseError.message
      );
    }
  }
};

// --------------------------------------------------
// 5. Start resume analysis
// --------------------------------------------------

const analyzeResume = async (req, res) => {
  try {
    console.log("ANALYZE ROUTE HIT:", req.params.id);

    const { id } = req.params;
    const force = req.body?.force === true;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID.",
      });
    }

    const resume = await Resume.findById(id);

    console.log(
      "RESUME DATABASE LOOKUP:",
      resume ? "FOUND" : "NOT FOUND"
    );

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    // Return previously completed analysis.
    if (
      resume.analysisStatus === "completed" &&
      !force &&
      resume.analysis
    ) {
      return res.status(200).json({
        success: true,
        message: "Previously saved analysis retrieved successfully.",
        resumeId: resume._id,
        fileName: resume.originalName,
        analysis: resume.analysis,
        analyzedAt: resume.analyzedAt,
        analysisStatus: "completed",
        cached: true,
      });
    }

    // Prevent duplicate analysis requests.
    const statusFilter = force
      ? { $ne: "processing" }
      : { $nin: ["processing", "completed"] };

    const lockedResume = await Resume.findOneAndUpdate(
      {
        _id: id,
        analysisStatus: statusFilter,
      },
      {
        $set: {
          analysisStatus: "processing",
          analysisError: null,
          analysis: null,
          analyzedAt: null,
        },
      },
      {
        new: true,
      }
    );

    if (!lockedResume) {
      const latestResume = await Resume.findById(id);

      if (!latestResume) {
        return res.status(404).json({
          success: false,
          message: "Resume not found.",
        });
      }

      if (
        latestResume.analysisStatus === "completed" &&
        !force &&
        latestResume.analysis
      ) {
        return res.status(200).json({
          success: true,
          message: "Previously saved analysis retrieved successfully.",
          resumeId: latestResume._id,
          fileName: latestResume.originalName,
          analysis: latestResume.analysis,
          analyzedAt: latestResume.analyzedAt,
          analysisStatus: "completed",
          cached: true,
        });
      }

      return res.status(409).json({
        success: false,
        message: "Resume analysis is already in progress.",
        analysisStatus: latestResume.analysisStatus,
      });
    }

    // Schedule background processing.
    setImmediate(() => {
      processResumeAnalysis(id);
    });

    // Return immediately without waiting for Ollama.
    return res.status(202).json({
      success: true,
      message: "Resume analysis started successfully.",
      resumeId: lockedResume._id,
      fileName: lockedResume.originalName,
      analysisStatus: "processing",
    });

  } catch (error) {
    console.error(
      "Unable to start resume analysis:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message || "Unable to start resume analysis.",
    });
  }
};

// --------------------------------------------------
// 6. Delete a resume
// --------------------------------------------------

const deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID.",
      });
    }

    const resume = await Resume.findById(id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    if (resume.analysisStatus === "processing") {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete a resume while analysis is in progress.",
      });
    }

    try {
      await fs.unlink(resume.filePath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }

    await Resume.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};


// --------------------------------------------------
// 7. Match an existing resume against a job description
// --------------------------------------------------

const matchResumeToJob = async (req, res) => {
  try {
    const { id } = req.params;
    const jobDescription = req.body?.job_description?.trim();

    // Validate resume ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID.",
      });
    }

    // Validate job description
    if (
      !jobDescription ||
      jobDescription.length < 50 ||
      jobDescription.length > 10000
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Job description must contain between 50 and 10,000 characters.",
      });
    }

    // Retrieve selected resume
    const resume = await Resume.findById(id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    const aiServiceUrl = (
      process.env.JOB_MATCHER_SERVICE_URL ||
      "http://127.0.0.1:8001"
    ).replace(/\/+$/, "");

    console.log(
      `Job matching started: ${resume.originalName}`
    );

    // Step 1: Read PDF
    const pdfBuffer = await fs.readFile(resume.filePath);

    // Step 2: Extract resume text
    const formData = new FormData();

    formData.append(
      "resume",
      new Blob([pdfBuffer], {
        type: "application/pdf",
      }),
      resume.originalName
    );

    const extractionResponse = await fetch(
      `${aiServiceUrl}/extract-resume`,
      {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(60000),
      }
    );

    const extractionResult = await parseServiceResponse(
      extractionResponse,
      "Job matching PDF extraction"
    );

    const resumeText = extractionResult.extracted_text;

    if (!resumeText || !resumeText.trim()) {
      return res.status(422).json({
        success: false,
        message: "No readable text found in the selected resume.",
      });
    }

    if (resumeText.length > 20000) {
      return res.status(422).json({
        success: false,
        message:
          "Extracted resume text exceeds the current AI service limit.",
      });
    }

    // Step 3: Match resume against job description
    const matchResponse = await fetch(
      `${aiServiceUrl}/match-job`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resume_text: resumeText,
          job_description: jobDescription,
        }),
        signal: AbortSignal.timeout(900000),
      }
    );

    const matchResult = await parseServiceResponse(
      matchResponse,
      "Job matching"
    );

    if (
      !matchResult.match ||
      typeof matchResult.match.match_score !== "number"
    ) {
      throw new Error(
        "The AI service returned an invalid job matching result."
      );
    }

    console.log(
      `Job matching completed: ${resume.originalName}`
    );

    return res.status(200).json({
      success: true,
      message: "Job matching completed successfully.",
      resumeId: resume._id,
      fileName: resume.originalName,
      match: matchResult.match,
    });

  } catch (error) {
    console.error("Job matching error:", error);

    return res.status(
      error.name === "TimeoutError" ||
      error.name === "AbortError"
        ? 504
        : 500
    ).json({
      success: false,
      message:
        error.message || "Unable to match resume with job description.",
    });
  }
};


// --------------------------------------------------
// 7. Export controllers
// --------------------------------------------------



module.exports = {
  uploadResume,
  getAllResumes,
  getResumeById,
  deleteResume,
  analyzeResume,
  matchResumeToJob,
};
