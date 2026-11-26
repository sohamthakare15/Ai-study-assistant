import React from "react";
import { BookOpen, GraduationCap, Bookmark, Info, Sparkles, CheckCircle2, AlertCircle, FileCode } from "lucide-react";
import { BackendStatus } from "../services/apiService";

interface HeaderProps {
  currentTab: "home" | "study" | "saved" | "about";
  onSelectTab: (tab: "home" | "study" | "saved" | "about") => void;
  savedCount: number;
  backendStatus: BackendStatus | null;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  savedCount,
  backendStatus,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div
            onClick={() => onSelectTab("home")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">
                  AI STUDY ASSISTANT
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                  <Sparkles className="w-3 h-3 mr-1 text-blue-600" />
                  Gemini
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Learn. Understand. Revise. Practice.
              </p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => onSelectTab("home")}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentTab === "home"
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Dashboard
            </button>

            <button
              onClick={() => onSelectTab("study")}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                currentTab === "study"
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Study Workspace</span>
            </button>

            <button
              onClick={() => onSelectTab("saved")}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors relative ${
                currentTab === "saved"
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>My Saved Notes</span>
              {savedCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-xs font-bold bg-blue-600 text-white">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onSelectTab("about")}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                currentTab === "about"
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Info className="w-4 h-4" />
              <span className="hidden md:inline">About & Security</span>
            </button>
          </nav>

          {/* Actions & Backend Status */}
          <div className="flex items-center gap-2">
            <a
              href="/api/download-single-html"
              download="ai-study-assistant-single-file.html"
              title="Download this complete application bundled into a 100% self-contained single HTML file"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors shadow-2xs"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Single HTML</span>
            </a>

            <div className="hidden lg:flex items-center">
              {backendStatus?.isConfigured ? (
                <div
                  title="Backend API Connected. Gemini key configured securely on server."
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Backend Ready</span>
                </div>
              ) : (
                <div
                  title="Key placeholder active in backend .env. Set GEMINI_API_KEY to test AI live."
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200"
                >
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Backend Connected</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
