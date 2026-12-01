
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  MessagesSquare,
  Bot,
  Settings,
  GraduationCap
} from "lucide-react";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Resume Analyzer", path: "/resume", icon: FileText },
  { name: "Job Matcher", path: "/jobs", icon: BriefcaseBusiness },
  { name: "Interview Prep", path: "/interview", icon: MessagesSquare },
  { name: "Career Assistant", path: "/assistant", icon: Bot },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-20 flex h-screen w-64 flex-col bg-[#252525] text-white">

      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E05252]">
          <GraduationCap size={23} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight">CareerGo</h1>
          <p className="text-xs text-gray-400">Your career companion</p>
        </div>
      </div>

      <div className="px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all ${
                  isActive
                    ? "bg-[#0F9D91] font-semibold text-white shadow-lg shadow-teal-900/20"
                    : "text-gray-400 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <Settings size={19} className="mb-3 text-gray-400" />
          <p className="text-sm font-medium">Settings</p>
          <p className="mt-1 text-xs text-gray-500">
            Manage your preferences
          </p>
        </div>
      </div>

    </aside>
  );
}
