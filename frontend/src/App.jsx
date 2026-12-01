
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import JobMatcher from "./pages/JobMatcher";

import { ResumeAnalysisProvider } from "./context/ResumeAnalysisContext";

function Placeholder({ title }) {
  return (
    <h1 className="text-2xl font-bold text-[#252525]">
      {title}
    </h1>
  );
}

export default function App() {
  return (
    <ResumeAnalysisProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/resume" element={<ResumeAnalyzer />} />
            <Route path="/jobs" element={<JobMatcher />} />
            <Route path="/interview" element={<Placeholder title="Interview Prep" />} />
            <Route path="/assistant" element={<Placeholder title="Career Assistant" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ResumeAnalysisProvider>
  );
}
