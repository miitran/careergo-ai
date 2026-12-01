
import { Bell, Search, ChevronDown } from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-[#E8E8E6] bg-white px-8">

      <div>
        <h2 className="text-lg font-semibold text-[#252525]">
          Career Workspace
        </h2>
        <p className="text-xs text-gray-500">
          Track your progress and build your future.
        </p>
      </div>

      <div className="flex items-center gap-5">

        <button className="text-gray-500 transition hover:text-[#E05252]">
          <Search size={20} />
        </button>

        <button className="relative text-gray-500 transition hover:text-[#E05252]">
          <Bell size={20} />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#E05252]" />
        </button>

        <div className="flex items-center gap-3 border-l border-gray-200 pl-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F9D91]/10 font-semibold text-[#0F9D91]">
            HP
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#252525]">
              Himanshu
            </p>
            <p className="text-xs text-gray-500">Student</p>
          </div>

          <ChevronDown size={16} className="text-gray-400" />
        </div>

      </div>
    </header>
  );
}
