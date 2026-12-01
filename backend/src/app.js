const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const resumeRoutes = require("./routes/resumeRoutes");

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Parse JSON requests
app.use(express.json({ limit: "10kb" }));


// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  // Resume status polling should not consume
  // the general API request allowance.
  // Read-only requests should not consume the write API allowance.
skip: (req) => {
  return req.method === "GET";
},
});

app.use("/api", limiter);


// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CareerGo API is running!",
    environment: process.env.NODE_ENV,
  });
});

// Resume routes
app.use("/api/resumes", resumeRoutes);

// Central error handler
app.use((err, req, res, next) => {
  console.error("API Error:", err.message);

  if (err instanceof require("multer").MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File size cannot exceed 5 MB."
        : "File upload failed.";

    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (err.message === "Only PDF files are allowed.") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

module.exports = app;