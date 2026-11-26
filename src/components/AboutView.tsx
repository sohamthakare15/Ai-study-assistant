import React from "react";
import {
  ShieldCheck,
  Server,
  Lock,
  GraduationCap,
  Layers,
  Code2,
  FileCheck,
  CheckCircle2,
  Terminal,
} from "lucide-react";

export const AboutView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-16">
      {/* Title */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Computer Engineering Project (SE / TE Academic Capstone)</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          AI Study Assistant Architecture & Security
        </h2>
        <p className="text-base text-slate-600 max-w-2xl mx-auto">
          Built according to professional software engineering standards with zero client-side credential exposure and modular services.
        </p>
      </div>

      {/* Security Architecture Diagram Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Zero-Exposure API Security Model
            </h3>
            <span className="text-xs text-emerald-700 font-semibold">
              Mandatory Security Constraint Satisfied
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          In typical novice applications, API keys are mistakenly embedded in frontend JavaScript or HTML files, allowing any user with browser DevTools to inspect network headers or local storage and steal the credentials.
        </p>

        {/* Visual Pipeline */}
        <div className="bg-slate-950 text-white rounded-2xl p-6 font-mono text-xs sm:text-sm space-y-4">
          <div className="text-slate-400 font-sans text-xs font-semibold uppercase tracking-wider">
            Data Flow Pipeline:
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center text-center">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-blue-400 font-bold block mb-1">Frontend (Browser)</span>
              <span className="text-slate-400 text-xs">React + Tailwind</span>
              <span className="text-[11px] text-emerald-400 block mt-1">Zero Secrets</span>
            </div>

            <div className="text-slate-500 font-bold text-center">
              ──────►<br />
              <span className="text-[11px] text-slate-400">POST /api/ai/*</span>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-950 border border-blue-800 shadow-md">
              <span className="text-white font-bold block mb-1">Our Backend</span>
              <span className="text-blue-300 text-xs">Express / Flask</span>
              <span className="text-[11px] text-amber-300 block mt-1">Reads process.env</span>
            </div>

            <div className="text-slate-500 font-bold text-center">
              ──────►<br />
              <span className="text-[11px] text-slate-400">GenAI SDK</span>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-950 border border-purple-800">
              <span className="text-purple-300 font-bold block mb-1">Google Gemini</span>
              <span className="text-slate-400 text-xs">gemini-3.8-flash</span>
              <span className="text-[11px] text-emerald-400 block mt-1">Validated Output</span>
            </div>
          </div>
        </div>

        {/* Bullet verification points */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>No keys in client bundles:</strong> No frontend references to GEMINI_API_KEY.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>No keys in storage:</strong> Local Storage holds only generated study notes.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Error isolation:</strong> Internal stack traces and key details are never leaked.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Configurable models:</strong> Uses standard `GEMINI_MODEL` environment variable.</span>
          </div>
        </div>
      </div>

      {/* Second-Year Engineering Technical Features Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <Code2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Technical Stack & Project Scope
            </h3>
            <span className="text-xs text-slate-500">
              Clean, modular, and easy to explain during code walk-throughs
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-slate-900">Frontend Layer</h4>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>• React 19 + TypeScript</li>
              <li>• Tailwind CSS for responsive styling</li>
              <li>• Interactive active-recall flashcard engine</li>
              <li>• Self-scoring MCQ test engine</li>
              <li>• Browser Local Storage persistence</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-slate-900">Backend API Layer</h4>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>• Node.js Express full-stack server</li>
              <li>• Python Flask standalone server included</li>
              <li>• PyMuPDF / pdf-parse text extraction</li>
              <li>• Strict request validation and sanitization</li>
              <li>• Zero database / zero external auth overhead</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-slate-900">AI Integration</h4>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>• Official `@google/genai` TypeScript SDK</li>
              <li>• Official `google-genai` Python SDK</li>
              <li>• Configurable model (gemini-3.8-flash)</li>
              <li>• Strict JSON response schemas</li>
              <li>• Defensive parsing and fallback routines</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Instructions on Running Locally with Python or Node */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Running Locally for College Viva / Lab Evaluation
            </h3>
            <span className="text-xs text-slate-500">
              Both Node.js full-stack and Python/Flask backend configurations are provided
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-950 text-slate-200 font-mono text-xs space-y-2">
            <div className="text-emerald-400 font-bold"># Option 1: Live Interactive Node/Express Dev Server (Port 3000)</div>
            <div>npm install</div>
            <div>cp .env.example .env  # Add your GEMINI_API_KEY</div>
            <div>npm run dev</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 text-slate-200 font-mono text-xs space-y-2">
            <div className="text-purple-400 font-bold"># Option 2: Standalone Python Flask Backend (Port 5000)</div>
            <div>pip install -r requirements.txt</div>
            <div>python python_backend/app.py</div>
          </div>
        </div>
      </div>
    </div>
  );
};
