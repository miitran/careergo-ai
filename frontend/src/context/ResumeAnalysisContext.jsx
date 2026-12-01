
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import axios from "axios";

const ResumeAnalysisContext = createContext(null);

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const POLLING_INTERVAL = 2500;

export function ResumeAnalysisProvider({ children }) {
  const [analysis, setAnalysis] = useState(null);
  const [analyzedFileName, setAnalyzedFileName] = useState("");
  const [analyzedResumeId, setAnalyzedResumeId] = useState(null);

  const [analyzingId, setAnalyzingId] = useState(null);
  const [analysisStatus, setAnalysisStatus] = useState("idle");
  const [analysisError, setAnalysisError] = useState("");
  const [analysisSuccess, setAnalysisSuccess] = useState("");

  // Start monitoring an existing background analysis.
  const monitorResume = useCallback((resumeId) => {
    if (!resumeId) return;

    setAnalyzingId(resumeId);
    setAnalysisStatus("processing");
    setAnalysisError("");
    setAnalysisSuccess("");
  }, []);

  // Start resume analysis.
  const analyzeResume = useCallback(async (resume) => {
    setAnalyzingId(resume._id);
    setAnalysisStatus("processing");
    setAnalysisError("");
    setAnalysisSuccess("");

    try {
      const response = await axios.post(
        `${API_URL}/resumes/${resume._id}/analyze`,
        {},
        {
          timeout: 30000,
        }
      );

      // A previously completed analysis is returned immediately.
      if (
        response.data.analysisStatus === "completed" ||
        response.data.analysis
      ) {
        setAnalysis(response.data.analysis);
        setAnalyzedFileName(resume.originalName);
        setAnalyzedResumeId(resume._id);

        setAnalysisStatus("completed");
        setAnalysisSuccess(
          response.data.cached
            ? "Saved analysis retrieved successfully."
            : "Resume analyzed successfully."
        );

        setAnalyzingId(null);

        return response.data;
      }

      // The backend has accepted the background task.
      if (response.data.analysisStatus === "processing") {
        setAnalyzingId(resume._id);
        setAnalysisStatus("processing");

        return response.data;
      }

      throw new Error(
        response.data.message || "Unable to start resume analysis."
      );
    } catch (error) {
      // Another request may already be processing this resume.
      if (
        error.response?.status === 409 &&
        error.response?.data?.analysisStatus === "processing"
      ) {
        setAnalyzingId(resume._id);
        setAnalysisStatus("processing");

        return {
          ...error.response.data,
          resumeId: resume._id,
        };
      }

      const message =
        error.response?.data?.message ||
        error.message ||
        "Unable to analyze resume. Please try again.";

      setAnalysisError(message);
      setAnalysisStatus("failed");
      setAnalyzingId(null);

      throw error;
    }
  }, []);

  // Poll the backend while a resume is being analyzed.
  useEffect(() => {
    if (!analyzingId) return;

    const currentResumeId = analyzingId;

    let cancelled = false;
    let timeoutId = null;

    const checkAnalysisStatus = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/resumes/${currentResumeId}`
        );

        if (cancelled) return;

        const resume = response.data.resume;

        if (!resume) {
          throw new Error("Resume information was not returned.");
        }

        // Analysis has finished successfully.
        if (
          resume.analysisStatus === "completed" &&
          resume.analysis
        ) {
          setAnalysis(resume.analysis);
          setAnalyzedFileName(resume.originalName);
          setAnalyzedResumeId(resume._id);

          setAnalysisStatus("completed");
          setAnalysisError("");
          setAnalysisSuccess("Resume analyzed successfully.");

          setAnalyzingId((current) =>
            current === currentResumeId ? null : current
          );

          return;
        }

        // Analysis failed on the backend.
        if (resume.analysisStatus === "failed") {
          setAnalysisStatus("failed");
          setAnalysisError(
            resume.analysisError ||
              "Resume analysis failed. Please try again."
          );

          setAnalyzingId((current) =>
            current === currentResumeId ? null : current
          );

          return;
        }

        // Continue polling while analysis is running.
        if (!cancelled) {
          timeoutId = setTimeout(
            checkAnalysisStatus,
            POLLING_INTERVAL
          );
        }
      } catch (error) {
        if (cancelled) return;

        console.error("Resume analysis polling error:", error);

        // Keep checking if there is a temporary network error.
        timeoutId = setTimeout(
          checkAnalysisStatus,
          POLLING_INTERVAL
        );
      }
    };

    checkAnalysisStatus();

    return () => {
      cancelled = true;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [analyzingId]);

  // Restore a previously saved analysis from MongoDB.
  const restoreAnalysis = useCallback(async (resumeId) => {
    try {
      const response = await axios.get(
        `${API_URL}/resumes/${resumeId}`
      );

      const resume = response.data.resume;

      if (
        resume.analysisStatus === "completed" &&
        resume.analysis
      ) {
        setAnalysis(resume.analysis);
        setAnalyzedFileName(resume.originalName);
        setAnalyzedResumeId(resume._id);

        setAnalysisStatus("completed");
        setAnalysisError("");
        setAnalysisSuccess(
          "Previous analysis restored successfully."
        );

        return resume.analysis;
      }

      if (resume.analysisStatus === "processing") {
        monitorResume(resume._id);
      }

      if (resume.analysisStatus === "failed") {
        setAnalysisStatus("failed");
        setAnalysisError(
          resume.analysisError || "Previous analysis failed."
        );
      }

      return null;
    } catch (error) {
      console.error("Analysis restoration failed:", error);
      return null;
    }
  }, [monitorResume]);

  // Clear the current analysis.
  const clearAnalysis = useCallback(() => {
    setAnalysis(null);
    setAnalyzedFileName("");
    setAnalyzedResumeId(null);

    setAnalysisStatus("idle");
    setAnalysisError("");
    setAnalysisSuccess("");
  }, []);

  return (
    <ResumeAnalysisContext.Provider
      value={{
        analysis,
        analyzedFileName,
        analyzedResumeId,
        analyzingId,
        analysisStatus,
        analysisError,
        analysisSuccess,
        analyzeResume,
        monitorResume,
        restoreAnalysis,
        clearAnalysis,
      }}
    >
      {children}
    </ResumeAnalysisContext.Provider>
  );
}

export function useResumeAnalysis() {
  const context = useContext(ResumeAnalysisContext);

  if (!context) {
    throw new Error(
      "useResumeAnalysis must be used inside ResumeAnalysisProvider."
    );
  }

  return context;
}
