import React from "react";
import {
  FileText,
  HelpCircle,
  ListOrdered,
  BookA,
  CheckSquare,
  Layers,
  FileSpreadsheet,
  ListTodo,
  Upload,
  ClipboardPaste,
  Bookmark,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import { SAMPLE_MATERIALS, SampleTopic } from "../data/sampleMaterials";

interface HeroDashboardProps {
  onStartUpload: () => void;
  onStartPaste: () => void;
  onViewSaved: () => void;
  onSelectFeature: (featureKey: string) => void;
  onLoadSample: (sample: SampleTopic) => void;
  savedCount: number;
}

export const HeroDashboard: React.FC<HeroDashboardProps> = ({
  onStartUpload,
  onStartPaste,
  onViewSaved,
  onSelectFeature,
  onLoadSample,
  savedCount,
}) => {
  const featureList = [
    {
      key: "summarize",
      title: "Summarize",
      description: "Generate short, medium, or detailed conceptual summaries with core takeaways.",
      icon: FileText,
      color: "from-blue-500 to-indigo-600",
      bgLight: "bg-blue-50 text-blue-700 border-blue-200",
      badge: "3 Lengths",
    },
    {
      key: "explain",
      title: "Explain Topic",
      description: "Break down difficult concepts using intuitive explanations, examples, and key ideas.",
      icon: HelpCircle,
      color: "from-purple-500 to-violet-600",
      bgLight: "bg-purple-50 text-purple-700 border-purple-200",
      badge: "Deep Intuition",
    },
    {
      key: "key-points",
      title: "Key Points",
      description: "Extract categorized high-yield points: Definitions, Concepts, Properties, and Applications.",
      icon: ListOrdered,
      color: "from-emerald-500 to-teal-600",
      bgLight: "bg-emerald-50 text-emerald-700 border-emerald-200",
      badge: "Exam Yield",
    },
    {
      key: "terms",
      title: "Important Terms",
      description: "Build an instant technical glossary of core terms and student-friendly definitions.",
      icon: BookA,
      color: "from-amber-500 to-orange-600",
      bgLight: "bg-amber-50 text-amber-700 border-amber-200",
      badge: "Definitions",
    },
    {
      key: "questions",
      title: "Practice Quiz & MCQs",
      description: "Generate 4-option MCQs with instant answer verification plus short answer model questions.",
      icon: CheckSquare,
      color: "from-rose-500 to-pink-600",
      bgLight: "bg-rose-50 text-rose-700 border-rose-200",
      badge: "Interactive",
    },
    {
      key: "flashcards",
      title: "Active Flashcards",
      description: "Flip through interactive 3D flashcards with mastery tracking and shuffle modes.",
      icon: Layers,
      color: "from-cyan-500 to-blue-600",
      bgLight: "bg-cyan-50 text-cyan-700 border-cyan-200",
      badge: "Active Recall",
    },
    {
      key: "revision",
      title: "Revision Sheet",
      description: "Compact 1-page rapid revision cheat sheet with formulas, rules, and common exam questions.",
      icon: FileSpreadsheet,
      color: "from-indigo-500 to-purple-600",
      bgLight: "bg-indigo-50 text-indigo-700 border-indigo-200",
      badge: "1-Page Cheat Sheet",
    },
    {
      key: "checklist",
      title: "Study Checklist",
      description: "Auto-generate actionable sequential learning tasks with priority and local progress tracking.",
      icon: ListTodo,
      color: "from-teal-500 to-emerald-600",
      bgLight: "bg-teal-50 text-teal-700 border-teal-200",
      badge: "Progress Tracker",
    },
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-blue-900 via-slate-900 to-slate-950 text-white p-8 sm:p-12 shadow-2xl border border-slate-800">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>AI-Powered Second-Year Engineering Study Suite</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white mb-4">
            AI Study Assistant
          </h1>

          <p className="text-xl sm:text-2xl font-medium text-blue-200 mb-4">
            “Learn. Understand. Revise. Practice.”
          </p>

          <p className="text-base sm:text-lg text-slate-300 mb-8 leading-relaxed max-w-2xl">
            Turn your study material into simple explanations, summaries, revision notes, and practice questions. Designed specifically for college students preparing for tests and university exams.
          </p>

          {/* Main Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-8">
            <button
              onClick={onStartUpload}
              className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm sm:text-base shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Upload className="w-5 h-5" />
              <span>Upload Notes (PDF)</span>
            </button>

            <button
              onClick={onStartPaste}
              className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm sm:text-base border border-slate-700 flex items-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <ClipboardPaste className="w-5 h-5" />
              <span>Paste Text</span>
            </button>

            <button
              onClick={onViewSaved}
              className="px-5 py-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-medium text-sm sm:text-base border border-slate-700/60 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Bookmark className="w-4 h-4 text-blue-400" />
              <span>My Saved Notes</span>
              {savedCount > 0 && (
                <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-bold bg-blue-500 text-white">
                  {savedCount}
                </span>
              )}
            </button>
          </div>

          {/* Quick Demo Pre-load Bar */}
          <div className="pt-6 border-t border-slate-800/80">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-3">
              Or test immediately with sample engineering material:
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_MATERIALS.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => onLoadSample(sample)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-700 border border-slate-700/80 text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3 h-3 text-blue-400" />
                  <span>{sample.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Comprehensive Study Capabilities
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Choose any targeted study mode or generate a complete study package in one click.
            </p>
          </div>
          <button
            onClick={() => onSelectFeature("all")}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium text-sm shadow-md flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate All Features at Once</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {featureList.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.key}
                onClick={() => onSelectFeature(feat.key)}
                className="group relative bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-blue-300 transition-all duration-200 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feat.color} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${feat.bgLight}`}
                    >
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors mb-2">
                    {feat.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {feat.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
                  <span>Open Tool</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Step Academic Workflow */}
      <section className="bg-slate-50 border border-slate-200/80 rounded-2xl p-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            Study Methodology
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
            The 4-Step Mastery Cycle
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Engineered around cognitive science principles for long-term retention and exam success.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm mb-3">
              1
            </div>
            <h4 className="font-semibold text-slate-900 mb-1">Learn & Ingest</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upload textbook PDFs, lecture notes, or paste code & formulas. Validated text extraction with PyMuPDF.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-sm mb-3">
              2
            </div>
            <h4 className="font-semibold text-slate-900 mb-1">Understand Intuitively</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Gemini simplifies abstract mechanics with real-world examples, core definitions, and concise summaries.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-sm mb-3">
              3
            </div>
            <h4 className="font-semibold text-slate-900 mb-1">Revise Efficiently</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Review 1-page high-density revision sheets, key formulas, categorized takeaways, and checklists.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-sm mb-3">
              4
            </div>
            <h4 className="font-semibold text-slate-900 mb-1">Practice & Test</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Active recall via interactive 3D flashcards, timed MCQs with answer explanations, and short-answer prompts.
            </p>
          </div>
        </div>
      </section>

      {/* Security & Client Project Highlights */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-lg">
              Strict Backend Security Architecture
            </h4>
            <p className="text-sm text-slate-600 mt-1 max-w-xl">
              The Gemini API key is stored strictly on the server and is never passed to HTML, JavaScript, or the browser. Zero keys exposed in frontend network requests.
            </p>
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                Browser Local Storage (No database overhead)
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                No Mock Data (Real Gemini API)
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                Configurable model: gemini-3.8-flash
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
