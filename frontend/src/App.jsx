import { Link, NavLink, Route, Routes } from "react-router-dom";

import HomePage from "./pages/HomePage";
import MeetingDetailPage from "./pages/MeetingDetailPage";

function App() {
  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#1F2328]">
      <header className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            className="text-sm font-semibold tracking-[-0.01em] text-[#1F2328] transition-colors duration-150 ease-out hover:text-[#0071E3]"
            to="/"
          >
            Meeting Summarizer
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-4">
            <NavLink
              className={({ isActive }) =>
                `rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors duration-150 ease-out ${
                  isActive
                    ? "bg-[#F0F7FF] text-[#0071E3]"
                    : "text-[#57606A] hover:bg-[#F4F3F1] hover:text-[#1F2328]"
                }`
              }
              end
              to="/"
            >
              Meetings
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Routes>
          <Route element={<HomePage />} path="/" />
          <Route element={<MeetingDetailPage />} path="/meetings/:meetingId" />
        </Routes>
      </main>
    </div>
  );
}

export default App;
