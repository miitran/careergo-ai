
import {
  FileText,
  BriefcaseBusiness,
  MessageSquare,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  Target,
  Clock,
  Sparkles,
  CircleCheck,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

const stats = [
  {
    title: "Resume Score",
    value: "0",
    unit: "/100",
    change: "Analyze your resume",
    icon: FileText,
    color: "text-[#0F9D91]",
    bg: "bg-[#0F9D91]/10",
  },
  {
    title: "Jobs Matched",
    value: "0",
    unit: "",
    change: "Find suitable roles",
    icon: BriefcaseBusiness,
    color: "text-[#E05252]",
    bg: "bg-[#E05252]/10",
  },
  {
    title: "Interviews Practiced",
    value: "0",
    unit: "",
    change: "Start practicing",
    icon: MessageSquare,
    color: "text-[#0F9D91]",
    bg: "bg-[#0F9D91]/10",
  },
  {
    title: "Skills Identified",
    value: "0",
    unit: "",
    change: "Discover your strengths",
    icon: Target,
    color: "text-[#E05252]",
    bg: "bg-[#E05252]/10",
  },
];

const actions = [
  {
    title: "Analyze Your Resume",
    description: "Get AI-powered feedback and improve your resume.",
    icon: FileText,
    path: "/resume",
    color: "bg-[#0F9D91]/10 text-[#0F9D91]",
  },
  {
    title: "Match a Job Description",
    description: "Discover skill gaps and suitable job opportunities.",
    icon: BriefcaseBusiness,
    path: "/jobs",
    color: "bg-[#E05252]/10 text-[#E05252]",
  },
  {
    title: "Practice Interviews",
    description: "Prepare for technical and HR interview rounds.",
    icon: MessageSquare,
    path: "/interview",
    color: "bg-[#0F9D91]/10 text-[#0F9D91]",
  },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#0F9D91]">
            YOUR CAREER JOURNEY STARTS HERE
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#252525]">
            Welcome back, Himanshu!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Build your skills, prepare smarter, and move closer to your dream job.
          </p>
        </div>

        <button
          onClick={() => navigate("/resume")}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#E05252] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#CB4444]"
        >
          <Sparkles size={17} />
          Explore CareerGo
          <ArrowUpRight size={16} />
        </button>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#252525]">
            Your Overview
          </h2>

          <span className="text-xs text-gray-400">
            Your activity
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-[#E8E8E6] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <TrendingUp size={17} className="text-gray-300" />
                </div>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-[#252525]">
                    {stat.value}
                  </span>

                  <span className="text-sm text-gray-400">
                    {stat.unit}
                  </span>
                </div>

                <p className="mt-1 text-sm font-semibold text-[#383838]">
                  {stat.title}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {stat.change}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Career Progress and AI Assistant */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Career Readiness */}
        <div className="rounded-2xl border border-[#E8E8E6] bg-white p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#252525]">
                Career Readiness
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your preparation journey at a glance
              </p>
            </div>

            <div className="rounded-lg bg-[#0F9D91]/10 p-2 text-[#0F9D91]">
              <Target size={21} />
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-3 flex items-end justify-between">
              <span className="text-sm font-medium text-gray-600">
                Overall progress
              </span>

              <span className="text-2xl font-bold text-[#252525]">
                0%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div className="h-full w-0 rounded-full bg-[#0F9D91]" />
            </div>

            <p className="mt-3 text-xs text-gray-400">
              Complete your first activity to start tracking your progress.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div className="rounded-xl bg-[#F7F7F5] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#383838]">
                <CircleCheck size={17} className="text-[#0F9D91]" />
                Resume Preparation
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Upload and analyze your resume.
              </p>
            </div>

            <div className="rounded-xl bg-[#F7F7F5] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#383838]">
                <Target size={17} className="text-[#E05252]" />
                Interview Preparation
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Practice questions and improve your answers.
              </p>
            </div>

          </div>
        </div>

        {/* AI Assistant */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#252525] p-6 text-white">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F9D91]">
              <Sparkles size={23} />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#0F9D91]">
              Your AI Career Companion
            </p>

            <h2 className="mt-3 text-2xl font-bold leading-tight">
              Make your next career move with confidence.
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              Get guidance on skills, resumes, interviews, and career growth.
            </p>
          </div>

          <button
            onClick={() => navigate("/assistant")}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F9D91] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0D887E]"
          >
            Talk to AI Assistant
            <ArrowRight size={17} />
          </button>
        </div>

      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#252525]">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Continue building your career profile.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                to={action.path}
                className="group rounded-2xl border border-[#E8E8E6] bg-white p-5 transition hover:-translate-y-1 hover:border-[#0F9D91]/40 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-gray-300 transition group-hover:text-[#0F9D91]"
                  />
                </div>

                <h3 className="mt-5 font-bold text-[#252525]">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-[#E8E8E6] bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#252525]">
              Recent Activity
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your latest actions will appear here.
            </p>
          </div>

          <Clock size={20} className="text-gray-400" />
        </div>

        <div className="py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F7F5]">
            <Clock size={22} className="text-gray-400" />
          </div>

          <p className="mt-3 text-sm font-semibold text-[#383838]">
            No activity yet
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Your CareerGo journey starts with your first action.
          </p>
        </div>
      </section>

    </div>
  );
}
