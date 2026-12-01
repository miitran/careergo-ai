
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Sparkles,
  FileText,
  BriefcaseBusiness,
  Target,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  TrendingUp,
  LoaderCircle,
  RefreshCw,
  Award,
  XCircle,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function JobMatcher() {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isMatching, setIsMatching] = useState(false);

  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [matchedFileName, setMatchedFileName] = useState("");

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await axios.get(`${API_URL}/resumes`);

      const fetchedResumes = response.data.resumes || [];

      setResumes(fetchedResumes);

      if (fetchedResumes.length > 0) {
        setSelectedResumeId((previous) =>
          fetchedResumes.some((resume) => resume._id === previous)
            ? previous
            : fetchedResumes[0]._id
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load resumes. Check your backend connection."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleMatch = async () => {
    setError("");
    setResult(null);

    if (!selectedResumeId) {
      setError("Please select a resume first.");
      return;
    }

    if (jobDescription.trim().length < 50) {
      setError("Job description must contain at least 50 characters.");
      return;
    }

    if (jobDescription.trim().length > 10000) {
      setError("Job description cannot exceed 10,000 characters.");
      return;
    }

    const selectedResume = resumes.find(
      (resume) => resume._id === selectedResumeId
    );

    setIsMatching(true);

    try {
      const response = await axios.post(
        `${API_URL}/resumes/${selectedResumeId}/match-job`,
        {
          job_description: jobDescription.trim(),
        },
        {
          timeout: 900000,
        }
      );

      if (!response.data?.success || !response.data?.match) {
        throw new Error("The server returned an invalid matching result.");
      }

      setResult(response.data.match);
      setMatchedFileName(
        response.data.fileName ||
          selectedResume?.originalName ||
          "Selected resume"
      );
    } catch (err) {
      console.error("Job matching failed:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Job matching failed. Please try again."
      );
    } finally {
      setIsMatching(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError("");
  };

  const formatScore = (score) => {
    const value = Number(score);
    return Number.isFinite(value)
      ? Math.min(100, Math.max(0, value))
      : 0;
  };

  const matchingScore = result
    ? formatScore(result.match_score)
    : 0;

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#0F9D91]">
          <Sparkles size={16} />
          AI Career Tools
        </div>

        <h1 className="text-2xl font-bold text-[#252525]">
          Job Matcher
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Compare your resume with a job description and discover
          how well your skills and experience match the role.
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <p>{error}</p>

          <button
            onClick={() => setError("")}
            className="ml-auto"
            aria-label="Dismiss error"
          >
            <XCircle size={17} />
          </button>
        </div>
      )}

      {/* Input section */}
      <section className="space-y-6 rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm sm:p-8">
        <div>
          <h2 className="text-lg font-semibold text-[#252525]">
            Match your resume with a job
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Choose an existing resume and provide the target job description.
          </p>
        </div>

        {/* Resume selection */}
        <div>
          <label
            htmlFor="resume-select"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#383838]"
          >
            <FileText size={17} className="text-[#0F9D91]" />
            Select your resume
          </label>

          {isLoading ? (
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 p-4 text-sm text-gray-500">
              <LoaderCircle size={17} className="animate-spin" />
              Loading resumes...
            </div>
          ) : resumes.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              No resumes found. Upload a resume from the Resume Analyzer page first.
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                id="resume-select"
                value={selectedResumeId}
                onChange={(event) => {
                  setSelectedResumeId(event.target.value);
                  handleReset();
                }}
                disabled={isMatching}
                className="w-full rounded-xl border border-[#E8E8E6] bg-[#FAFAF9] px-4 py-3 text-sm text-[#252525] outline-none transition focus:border-[#0F9D91] focus:ring-2 focus:ring-[#0F9D91]/10"
              >
                {resumes.map((resume) => (
                  <option key={resume._id} value={resume._id}>
                    {resume.originalName}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={fetchResumes}
                disabled={isLoading || isMatching}
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E8E8E6] px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={isLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          )}
        </div>

        {/* Job description */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="job-description"
              className="flex items-center gap-2 text-sm font-semibold text-[#383838]"
            >
              <BriefcaseBusiness size={17} className="text-[#0F9D91]" />
              Job description
            </label>

            <span className="text-xs text-gray-400">
              {jobDescription.length}/10,000
            </span>
          </div>

          <textarea
            id="job-description"
            value={jobDescription}
            onChange={(event) => {
              setJobDescription(event.target.value);
              if (result) setResult(null);
            }}
            disabled={isMatching}
            maxLength={10000}
            rows={11}
            placeholder="Paste the complete job description here...

Example:
We are looking for a Software Development Engineer Intern.

Required skills:
- Data Structures and Algorithms
- C++ or Java
- React.js
- Node.js
- MongoDB

Responsibilities:
- Develop web applications
- Build REST APIs
- Write clean and maintainable code"
            className="w-full resize-y rounded-xl border border-[#E8E8E6] bg-[#FAFAF9] p-4 text-sm leading-6 text-[#383838] outline-none transition placeholder:text-gray-400 focus:border-[#0F9D91] focus:ring-2 focus:ring-[#0F9D91]/10 disabled:opacity-60"
          />

          <p className="mt-2 text-xs text-gray-400">
            Enter between 50 and 10,000 characters for accurate comparison.
          </p>
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleMatch}
          disabled={
            isMatching ||
            isLoading ||
            resumes.length === 0 ||
            jobDescription.trim().length < 50
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F9D91] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0D887E] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {isMatching ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Analyzing job match...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze Job Match
            </>
          )}
        </button>

        {isMatching && (
          <p className="text-xs leading-5 text-gray-500">
            The AI is extracting your resume details and comparing them
            with the job requirements. This may take a few minutes.
          </p>
        )}
      </section>

      {/* Results */}
      {result && (
        <section className="space-y-6" id="job-match-results">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#0F9D91]">
                <Target size={17} />
                AI-Powered Insights
              </div>

              <h2 className="text-xl font-bold text-[#252525]">
                Job Match Results
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Analysis for {matchedFileName}
              </p>
            </div>

            <button
              onClick={handleReset}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#E8E8E6] px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              <RefreshCw size={15} />
              New Analysis
            </button>
          </div>

          {/* Score and summary */}
          <div className="grid gap-5 lg:grid-cols-[0.8fr_2fr]">
            <div className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                <Award size={18} className="text-[#0F9D91]" />
                Match Score
              </div>

              <div className="mt-6 flex items-center justify-center">
                <div
                  className="flex h-40 w-40 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#0F9D91 ${matchingScore * 3.6}deg, #EAECEA 0deg)`,
                  }}
                >
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-4xl font-bold text-[#252525]">
                      {matchingScore}
                    </span>
                    <span className="text-sm text-gray-400">/100</span>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-xs leading-5 text-gray-500">
                AI-generated estimate of resume relevance to this job.
                This is not a hiring prediction.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#252525]">
                <FileText size={18} className="text-[#0F9D91]" />
                Match Summary
              </div>

              <p className="mt-4 text-sm leading-7 text-gray-600">
                {result.match_summary ||
                  "No match summary available."}
              </p>
            </div>
          </div>

          {/* Skills */}
          <div className="grid gap-5 md:grid-cols-2">
            <ResultCard
              title="Matching Skills"
              icon={<CheckCircle2 size={19} />}
              items={result.matching_skills}
              variant="teal"
              emptyMessage="No matching skills identified."
            />

            <ResultCard
              title="Missing Skills"
              icon={<XCircle size={19} />}
              items={result.missing_skills}
              variant="red"
              emptyMessage="No missing skills identified."
            />
          </div>

          {/* Experience */}
          <ResultCard
            title="Relevant Experience"
            icon={<BriefcaseBusiness size={19} />}
            items={result.relevant_experience}
            emptyMessage="No relevant experience identified."
            variant="teal"
          />

          {/* Strengths and improvement areas */}
          <div className="grid gap-5 md:grid-cols-2">
            <ResultCard
              title="Your Strengths"
              icon={<TrendingUp size={19} />}
              items={result.strengths}
              emptyMessage="No strengths identified."
              variant="teal"
            />

            <ResultCard
              title="Areas to Improve"
              icon={<Target size={19} />}
              items={result.improvement_areas}
              emptyMessage="No improvement areas identified."
              variant="red"
            />
          </div>

          {/* Recommendations */}
          <div className="rounded-2xl border border-[#E8E8E6] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Lightbulb size={22} />
              </div>

              <div>
                <h3 className="font-semibold text-[#252525]">
                  AI Recommendations
                </h3>

                <p className="text-xs text-gray-500">
                  Steps to improve your suitability for this role
                </p>
              </div>
            </div>

            {result.recommendations?.length > 0 ? (
              <div className="mt-5 space-y-3">
                {result.recommendations.map((item, index) => (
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
    </div>
  );
}

function ResultCard({
  title,
  icon,
  items,
  variant = "teal",
  emptyMessage,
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
