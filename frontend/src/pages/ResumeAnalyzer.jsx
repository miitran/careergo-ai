
import { useEffect, useRef, useState } from "react";
import axios from "axios";

import { useResumeAnalysis } from "../context/ResumeAnalysisContext";

import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Trash2,
  RefreshCw,
  LoaderCircle,
  FileCheck2,
  BrainCircuit,
  TrendingUp,
  Lightbulb,
  AlertTriangle,
  Award,
  Target,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ResumeAnalyzer() {
  const fileInputRef = useRef(null);

  // Global resume analysis state
  const {
    analysis,
    analyzedFileName,
    analyzedResumeId,
    analyzingId,
    analysisStatus,
    analysisError,
    analysisSuccess,
    analyzeResume,
    restoreAnalysis,
    clearAnalysis,
  } = useResumeAnalysis();

  // Local page state
  const [selectedFile, setSelectedFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch resumes and optionally restore the latest analysis
  const fetchResumes = async (shouldRestore = false) => {
    try {
      const response = await axios.get(`${API_URL}/resumes`);

      const fetchedResumes = response.data.resumes || [];

      setResumes(fetchedResumes);

      // Restore only when there is no analysis already in context.
      if (
        shouldRestore &&
        !analysis &&
        analysisStatus !== "processing"
      ) {
        const completedResumes = fetchedResumes
          .filter(
            (resume) =>
              resume.analysisStatus === "completed" &&
              resume.analyzedAt
          )
          .sort(
            (a, b) =>
              new Date(b.analyzedAt) - new Date(a.analyzedAt)
          );

        if (completedResumes.length > 0) {
          await restoreAnalysis(completedResumes[0]._id);
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your resumes. Check your backend connection."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Load resumes when the page opens.
  useEffect(() => {
    fetchResumes(true);
    // Run only when this page initially mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Validate selected PDF
  const handleFile = (file) => {
    setError("");
    setSuccess("");

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.type && file.type !== "application/pdf") {
      setError("Please select a valid PDF document.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size cannot exceed 5 MB.");
      return;
    }

    if (file.size === 0) {
      setError("The selected PDF is empty.");
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (event) => {
    handleFile(event.target.files[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Upload PDF
  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a resume first.");
      return;
    }

    setIsUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("resume", selectedFile);

      const response = await axios.post(
        `${API_URL}/resumes/upload`,
        formData
      );

      setSuccess(response.data.message);
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchResumes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Resume upload failed. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Start analysis using global context
  const handleAnalyze = async (resume) => {
    setError("");
    setSuccess("");

    try {
      const result = await analyzeResume(resume);

      // Update the local resume status after successful analysis.
      setResumes((previous) =>
        previous.map((item) =>
          item._id === resume._id
            ? {
                ...item,
                analysisStatus: "completed",
                analyzedAt:
                  result.analyzedAt || new Date().toISOString(),
              }
            : item
        )
      );
    } catch (err) {
      // The global context already stores the analysis error.
      console.error("Resume analysis failed:", err);
    }
  };

  // Delete resume
  const handleDelete = async (id) => {
    if (analyzingId === id) {
      setError("Please wait until the resume analysis finishes.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this resume? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      const response = await axios.delete(
        `${API_URL}/resumes/${id}`
      );

      setSuccess(response.data.message);

      setResumes((previous) =>
        previous.filter((resume) => resume._id !== id)
      );

      if (analyzedResumeId === id) {
        clearAnalysis();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this resume."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Formatting helpers
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#0F9D91]">
            <Sparkles size={16} />
            AI Career Tools
          </div>

          <h1 className="text-2xl font-bold text-[#252525]">
            Resume Analyzer
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Analyze your resume, understand your strengths and discover
            opportunities to improve your career profile.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E8E8E6] bg-white px-4 py-3">
          <ShieldCheck size={19} className="text-[#0F9D91]" />
          <span className="text-sm font-medium text-[#383838]">
            Secure PDF Upload
          </span>
        </div>
      </div>

      {/* Global analysis status */}
      {analysisStatus === "processing" && (
        <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4">
          <LoaderCircle
            size={21}
            className="animate-spin text-[#0F9D91]"
          />

          <div>
            <p className="text-sm font-semibold text-[#252525]">
              AI is analyzing your resume
            </p>

            <p className="mt-1 text-xs text-gray-600">
              You can navigate to other pages. Your analysis will continue.
            </p>
          </div>
        </div>
      )}

      {analysisStatus === "completed" && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm font-medium text-teal-800">
          <CheckCircle2 size={19} />
          {analysisSuccess || "Analysis completed successfully."}
        </div>
      )}

      {/* Error message */}
      {(error || analysisError) && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <p>{error || analysisError}</p>

          <button
            onClick={() => setError("")}
            className="ml-auto"
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Success message */}
      {(success || analysisSuccess) && analysisStatus !== "completed" && (
        <div className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-800">
          <CheckCircle2 size={19} className="shrink-0" />

          <p>{success || analysisSuccess}</p>

          <button
            onClick={() => setSuccess("")}
            className="ml-auto"
            aria-label="Dismiss success"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Upload section */}
      <section className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-[#252525]">
            Upload your resume
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Select a PDF document to add it to your CareerGo profile.
          </p>
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition sm:p-12 ${
            isDragging
              ? "border-[#0F9D91] bg-teal-50"
              : "border-gray-300 bg-[#FAFAF9] hover:border-[#0F9D91] hover:bg-teal-50/30"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0F9D91]/10 text-[#0F9D91]">
            <UploadCloud size={30} />
          </div>

          <h3 className="mt-5 text-base font-semibold text-[#252525]">
            Drag and drop your resume here
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            or click to browse files from your computer
          </p>

          <p className="mt-4 text-xs text-gray-400">
            Supported format: PDF · Maximum size: 5 MB
          </p>
        </div>

        {selectedFile && (
          <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#E8E8E6] bg-[#FAFAF9] p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#E05252]">
                <FileText size={22} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#252525]">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>

            <button
              onClick={removeSelectedFile}
              disabled={isUploading}
              className="flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              <X size={17} />
              Remove
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            Your PDF will be stored privately on the server.
          </p>

          <button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E05252] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#CB4444] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isUploading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <UploadCloud size={18} />
                Upload Resume
              </>
            )}
          </button>
        </div>
      </section>

      {/* Uploaded resumes */}
      <section className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#252525]">
              My Resumes
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select a resume to run an AI-powered analysis.
            </p>
          </div>

          <button
            onClick={() => {
              setIsLoading(true);
              fetchResumes();
            }}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg border border-[#E8E8E6] px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div className="flex items-center justify-center gap-3 py-12 text-sm text-gray-500">
              <LoaderCircle
                size={20}
                className="animate-spin text-[#0F9D91]"
              />
              Loading resumes...
            </div>
          ) : resumes.length === 0 ? (
            <div className="rounded-xl bg-[#FAFAF9] py-12 text-center">
              <FileCheck2
                size={36}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 font-medium text-[#383838]">
                No resumes uploaded yet
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Upload your first resume to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume._id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#E8E8E6] p-4 transition hover:border-[#0F9D91]/40 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#E05252]">
                      <FileText size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#252525]">
                        {resume.originalName}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatFileSize(resume.size)} · Uploaded{" "}
                        {formatDate(resume.uploadedAt)}
                      </p>

                      {resume.analysisStatus === "completed" && (
                        <p className="mt-1 text-xs font-medium text-[#0F9D91]">
                          <CheckCircle2
                            size={12}
                            className="mr-1 inline"
                          />
                          Analysis saved
                        </p>
                      )}

                      {resume.analysisStatus === "processing" && (
                        <p className="mt-1 text-xs font-medium text-amber-600">
                          Analysis in progress
                        </p>
                      )}

                      {resume.analysisStatus === "failed" && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          Previous analysis failed
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                    <button
                      onClick={() => handleAnalyze(resume)}
                      disabled={analyzingId !== null}
                      className="flex items-center gap-2 rounded-lg bg-[#0F9D91] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D887E] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {analyzingId === resume._id ? (
                        <>
                          <LoaderCircle
                            size={16}
                            className="animate-spin"
                          />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          {resume.analysisStatus === "completed"
                            ? "View Analysis"
                            : "Analyze Resume"}
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleDelete(resume._id)}
                      disabled={
                        deletingId === resume._id ||
                        analyzingId === resume._id ||
                        resume.analysisStatus === "processing"
                      }
                      title="Delete resume"
                      aria-label={`Delete ${resume.originalName}`}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      {deletingId === resume._id ? (
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AI analysis results */}
      {analysis && (
        <section
          id="analysis-results"
          className="scroll-mt-6 space-y-6"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#0F9D91]">
              <BrainCircuit size={17} />
              AI-Powered Insights
            </div>

            <h2 className="text-xl font-bold text-[#252525]">
              Resume Analysis Results
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Analysis for {analyzedFileName}
            </p>
          </div>

          {/* Score and summary */}
          <div className="grid gap-5 lg:grid-cols-[0.8fr_2fr]">
            <div className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                <Award size={18} className="text-[#0F9D91]" />
                Overall Resume Score
              </div>

              <div className="mt-6 flex items-end gap-2">
                <span className="text-5xl font-bold text-[#252525]">
                  {analysis.overall_score ?? "—"}
                </span>

                <span className="mb-1 text-lg text-gray-400">
                  /100
                </span>
              </div>

              <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#0F9D91] transition-all duration-700"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(analysis.overall_score) || 0)
                    )}%`,
                  }}
                />
              </div>

              <p className="mt-4 text-xs leading-5 text-gray-500">
                AI-generated estimate based on the content and presentation
                of the uploaded resume. It is not a hiring prediction.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#252525]">
                <FileText size={18} className="text-[#0F9D91]" />
                Professional Summary
              </div>

              <p className="mt-4 text-sm leading-7 text-gray-600">
                {analysis.summary || "No summary was provided."}
              </p>
            </div>
          </div>

          {/* Skills */}
          <div className="grid gap-5 md:grid-cols-2">
            <ResultCard
              icon={<Target size={19} />}
              title="Technical Skills"
              items={analysis.technical_skills}
              emptyMessage="No technical skills identified."
              variant="teal"
            />

            <ResultCard
              icon={<CheckCircle2 size={19} />}
              title="Soft Skills"
              items={analysis.soft_skills}
              emptyMessage="No soft skills identified."
              variant="teal"
            />
          </div>

          {/* Strengths and weaknesses */}
          <div className="grid gap-5 md:grid-cols-2">
            <ResultCard
              icon={<TrendingUp size={19} />}
              title="Your Strengths"
              items={analysis.strengths}
              emptyMessage="No strengths identified."
              variant="teal"
            />

            <ResultCard
              icon={<AlertTriangle size={19} />}
              title="Areas to Improve"
              items={analysis.weaknesses}
              emptyMessage="No improvement areas identified."
              variant="red"
            />
          </div>

          {/* Recommendations */}
          <div className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Lightbulb size={21} />
              </div>

              <div>
                <h3 className="font-semibold text-[#252525]">
                  AI Recommendations
                </h3>

                <p className="text-xs text-gray-500">
                  Actionable suggestions to improve your resume
                </p>
              </div>
            </div>

            {analysis.recommendations?.length > 0 ? (
              <div className="mt-5 space-y-3">
                {analysis.recommendations.map((item, index) => (
                  <div
                    key={index}
                    className="flex gap-3 rounded-xl bg-[#FAFAF9] p-4"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-xs font-bold text-[#0F9D91]">
                      {index + 1}
                    </span>

                    <p className="text-sm leading-6 text-gray-600">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-gray-500">
                No recommendations available.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Feature overview */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-[#252525]">
            Resume Intelligence
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Insights designed to help you improve your career profile.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <FeatureCard
            icon={<Sparkles size={21} />}
            title="Resume Score"
            description="Evaluate resume quality, structure and relevance."
          />

          <FeatureCard
            icon={<FileCheck2 size={21} />}
            title="Skill Extraction"
            description="Identify technical skills, projects and experience."
          />

          <FeatureCard
            icon={<CheckCircle2 size={21} />}
            title="Improvement Tips"
            description="Get actionable suggestions to strengthen your resume."
          />
        </div>
      </section>
    </div>
  );
}

// Reusable result card
function ResultCard({
  icon,
  title,
  items,
  emptyMessage,
  variant = "teal",
}) {
  const isRed = variant === "red";

  return (
    <div className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <span className={isRed ? "text-[#E05252]" : "text-[#0F9D91]"}>
          {icon}
        </span>

        <h3 className="font-semibold text-[#252525]">
          {title}
        </h3>
      </div>

      {items?.length > 0 ? (
        <ul className="mt-5 space-y-3">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <CheckCircle2
                size={17}
                className={`mt-0.5 shrink-0 ${
                  isRed ? "text-[#E05252]" : "text-[#0F9D91]"
                }`}
              />

              <span className="text-sm leading-6 text-gray-600">
                {item}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-gray-500">
          {emptyMessage}
        </p>
      )}
    </div>
  );
}

// Reusable feature card
function FeatureCard({ icon, title, description }) {
  return (
    <div className="rounded-2xl border border-[#E8E8E6] bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F9D91]">
        {icon}
      </div>

      <h3 className="mt-4 font-semibold text-[#252525]">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-gray-500">
        {description}
      </p>
    </div>
  );
}
