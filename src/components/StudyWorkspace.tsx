import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  FileText,
  Sparkles,
  RefreshCw,
  Copy,
  Download,
  Printer,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ListOrdered,
  BookA,
  CheckSquare,
  Layers,
  FileSpreadsheet,
  ListTodo,
  Check,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Eye,
  EyeOff,
  X,
  FileUp,
  FileDown,
} from "lucide-react";
import {
  FeatureType,
  StudyPacket,
  SummaryData,
  ExplainData,
  KeyPointsData,
  TermsData,
  QuestionsData,
  FlashcardsData,
  RevisionSheetData,
  ChecklistData,
} from "../types/study";
import { apiService } from "../services/apiService";
import { storageService } from "../services/storageService";
import {
  formatStudyPacketAsText,
  downloadTextFile,
  copyToClipboard,
  printStudyContent,
  exportStudyPacketAsPdf,
} from "../utils/downloadUtils";
import { SAMPLE_MATERIALS, SampleTopic } from "../data/sampleMaterials";

interface StudyWorkspaceProps {
  initialFeature?: FeatureType;
  initialMaterial?: string;
  initialTitle?: string;
  onSavedNoteAdded?: () => void;
}

export const StudyWorkspace: React.FC<StudyWorkspaceProps> = ({
  initialFeature = "summarize",
  initialMaterial = "",
  initialTitle = "",
  onSavedNoteAdded,
}) => {
  // Input State
  const [materialText, setMaterialText] = useState(initialMaterial);
  const [documentTitle, setDocumentTitle] = useState(initialTitle || "My Study Notes");
  const [selectedFeature, setSelectedFeature] = useState<FeatureType>(initialFeature);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [pdfFileInfo, setPdfFileInfo] = useState<{ name: string; pages: number; words: number } | null>(null);

  // Feature Options
  const [summaryLength, setSummaryLength] = useState<"short" | "medium" | "detailed">("medium");
  const [quizDifficulty, setQuizDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [explainTopicInput, setExplainTopicInput] = useState("");

  // Processing & Results State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active Results Container
  const [studyPacket, setStudyPacket] = useState<StudyPacket>({});

  // Interactive UI states for results
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlashcardFlipped, setIsFlashcardFlipped] = useState(false);
  const [quizUserAnswers, setQuizUserAnswers] = useState<Record<number, "A" | "B" | "C" | "D">>({});
  const [revealedShortAnswers, setRevealedShortAnswers] = useState<Record<number, boolean>>({});
  const [termSearchQuery, setTermSearchQuery] = useState("");
  const [flashcardMastery, setFlashcardMastery] = useState<Record<number, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Update when initial props change
  useEffect(() => {
    if (initialMaterial) {
      setMaterialText(initialMaterial);
    }
    if (initialTitle) {
      setDocumentTitle(initialTitle);
    }
    if (initialFeature) {
      setSelectedFeature(initialFeature);
    }
  }, [initialMaterial, initialTitle, initialFeature]);

  // Toast auto-dismiss
  useEffect(() => {
    if (toastMessage) {
      const t = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  // Handle PDF Upload via Backend
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setErrorMessage("Please upload a valid PDF file.");
      return;
    }

    setIsExtractingPdf(true);
    setErrorMessage(null);

    try {
      const result = await apiService.extractPdf(file);
      setMaterialText(result.text);
      const inferredTitle = file.name.replace(/\.pdf$/i, "").replace(/[-_]/g, " ");
      setDocumentTitle(inferredTitle);
      setPdfFileInfo({
        name: file.name,
        pages: result.numPages,
        words: result.wordCount,
      });
      showToast(`Extracted ${result.wordCount} words from ${result.numPages} pages.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to extract text from PDF.";
      setErrorMessage(msg);
    } finally {
      setIsExtractingPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Quick load sample material
  const handleLoadSample = (sample: SampleTopic) => {
    setMaterialText(sample.text);
    setDocumentTitle(sample.title);
    setPdfFileInfo(null);
    setErrorMessage(null);
    showToast(`Loaded sample: ${sample.title}`);
  };

  // AI Feature Generation Handler
  const handleGenerate = async (targetFeature = selectedFeature) => {
    if (!materialText || materialText.trim().length < 20) {
      setErrorMessage("Please enter or upload study material (at least a couple of sentences) to generate notes.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (targetFeature === "summarize") {
        const data: SummaryData = await apiService.summarize(materialText, summaryLength);
        setStudyPacket((prev) => ({
          ...prev,
          title: data.title || documentTitle,
          summary: data,
        }));
        setSelectedFeature("summarize");
      } else if (targetFeature === "explain") {
        const data: ExplainData = await apiService.explain(materialText, explainTopicInput);
        setStudyPacket((prev) => ({
          ...prev,
          title: data.topic || documentTitle,
          explain: data,
        }));
        setSelectedFeature("explain");
      } else if (targetFeature === "key-points") {
        const data: KeyPointsData = await apiService.getKeyPoints(materialText);
        setStudyPacket((prev) => ({
          ...prev,
          title: data.title || documentTitle,
          keyPoints: data,
        }));
        setSelectedFeature("key-points");
      } else if (targetFeature === "terms") {
        const data: TermsData = await apiService.getTerms(materialText);
        setStudyPacket((prev) => ({
          ...prev,
          terms: data,
        }));
        setSelectedFeature("terms");
      } else if (targetFeature === "questions") {
        const data: QuestionsData = await apiService.getQuestions(materialText, quizDifficulty, 5);
        setStudyPacket((prev) => ({
          ...prev,
          questions: data,
        }));
        setQuizUserAnswers({});
        setRevealedShortAnswers({});
        setSelectedFeature("questions");
      } else if (targetFeature === "flashcards") {
        const data: FlashcardsData = await apiService.getFlashcards(materialText, 8);
        setStudyPacket((prev) => ({
          ...prev,
          flashcards: data,
        }));
        setCurrentFlashcardIndex(0);
        setIsFlashcardFlipped(false);
        setFlashcardMastery({});
        setSelectedFeature("flashcards");
      } else if (targetFeature === "revision") {
        const data: RevisionSheetData = await apiService.getRevisionSheet(materialText);
        setStudyPacket((prev) => ({
          ...prev,
          title: data.topic || documentTitle,
          revisionSheet: data,
        }));
        setSelectedFeature("revision");
      } else if (targetFeature === "checklist") {
        const data: ChecklistData = await apiService.getChecklist(materialText);
        setStudyPacket((prev) => ({
          ...prev,
          title: data.title || documentTitle,
          checklist: data,
        }));
        setSelectedFeature("checklist");
      } else if (targetFeature === "all") {
        const fullPacket = await apiService.generateAll(materialText);
        setStudyPacket({
          ...fullPacket,
          title: fullPacket.title || documentTitle,
        });
        setSelectedFeature("summarize");
        showToast("Full study packet generated successfully!");
      }

      showToast("Study material generated!");
      // Smooth scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate study content.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Save to Local Storage
  const handleSaveToLocalStorage = () => {
    const hasAnyContent = Boolean(
      studyPacket.summary ||
      studyPacket.explain ||
      studyPacket.keyPoints ||
      studyPacket.terms ||
      studyPacket.questions ||
      studyPacket.flashcards ||
      studyPacket.revisionSheet ||
      studyPacket.checklist
    );

    if (!hasAnyContent) {
      setErrorMessage("No generated study content to save yet. Run an AI feature first.");
      return;
    }

    try {
      storageService.saveNote({
        title: documentTitle || studyPacket.title || "Untitled Study Note",
        sourceName: pdfFileInfo ? pdfFileInfo.name : "Pasted Notes",
        originalTextSnippet: materialText.slice(0, 300) + "...",
        summary: studyPacket.summary,
        explain: studyPacket.explain,
        keyPoints: studyPacket.keyPoints,
        importantTerms: studyPacket.terms,
        questions: studyPacket.questions,
        flashcards: studyPacket.flashcards,
        revisionSheet: studyPacket.revisionSheet,
        checklist: studyPacket.checklist,
      });

      showToast("Saved to 'My Saved Notes' in Local Storage!");
      if (onSavedNoteAdded) onSavedNoteAdded();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save note.";
      setErrorMessage(msg);
    }
  };

  // Download TXT
  const handleDownloadTxt = () => {
    const formattedText = formatStudyPacketAsText({
      ...studyPacket,
      title: documentTitle || studyPacket.title || "Study Material",
    });
    const filename = `${(documentTitle || "study-notes")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-notes.txt`;
    downloadTextFile(filename, formattedText);
    showToast("Downloaded study material (.txt)!");
  };

  // Export Printable PDF with jsPDF
  const handleExportPdf = () => {
    try {
      exportStudyPacketAsPdf({
        ...studyPacket,
        title: documentTitle || studyPacket.title || "Study Material",
      });
      showToast("Generated and downloaded printable PDF!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate PDF.";
      setErrorMessage(msg);
    }
  };

  // Copy All to Clipboard
  const handleCopyAll = async () => {
    const formattedText = formatStudyPacketAsText({
      ...studyPacket,
      title: documentTitle || studyPacket.title || "Study Material",
    });
    const ok = await copyToClipboard(formattedText);
    if (ok) showToast("Copied study notes to clipboard!");
    else setErrorMessage("Failed to copy to clipboard.");
  };

  // Print Revision Sheet
  const handlePrint = () => {
    const html = `
      <h2>${documentTitle || studyPacket.title || "Revision Sheet"}</h2>
      ${
        studyPacket.summary
          ? `<div class="card"><h3>Summary</h3><p>${studyPacket.summary.summary}</p></div>`
          : ""
      }
      ${
        studyPacket.revisionSheet
          ? `
          <div class="card">
            <h3>Key Concepts</h3>
            <ul>${studyPacket.revisionSheet.keyConcepts.map((c) => `<li>${c}</li>`).join("")}</ul>
            <h3>Formulas / Rules</h3>
            <ul>${studyPacket.revisionSheet.formulasOrRules.map((f) => `<li>${f}</li>`).join("")}</ul>
            <h3>Exam Tips</h3>
            <ul>${studyPacket.revisionSheet.examTips.map((t) => `<li>${t}</li>`).join("")}</ul>
          </div>
        `
          : ""
      }
      ${
        studyPacket.keyPoints
          ? `
          <div class="card">
            <h3>Key Takeaways</h3>
            <ul>${studyPacket.keyPoints.points.map((p) => `<li><strong>[${p.category}] ${p.point}:</strong> ${p.detail}</li>`).join("")}</ul>
          </div>
        `
          : ""
      }
    `;
    printStudyContent(documentTitle || "Study Notes", html);
  };

  // Toggle checklist item status in local packet
  const handleToggleChecklist = (id: string) => {
    if (!studyPacket.checklist) return;
    const updated = studyPacket.checklist.checklist.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    setStudyPacket({
      ...studyPacket,
      checklist: {
        ...studyPacket.checklist,
        checklist: updated,
      },
    });
  };

  // Word count of current input
  const wordsCount = materialText.trim() ? materialText.trim().split(/\s+/).length : 0;
  const charsCount = materialText.length;

  const hasAnyResults = Boolean(
    studyPacket.summary ||
    studyPacket.explain ||
    studyPacket.keyPoints ||
    studyPacket.terms ||
    studyPacket.questions ||
    studyPacket.flashcards ||
    studyPacket.revisionSheet ||
    studyPacket.checklist
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-slate-700 animate-fade-in text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="bg-amber-50/90 border border-amber-200 text-amber-900 p-4 sm:p-5 rounded-2xl flex items-start gap-3 shadow-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <span className="font-bold text-sm block">{errorMessage}</span>
            {errorMessage.toLowerCase().includes("api key") && (
              <div className="text-xs text-amber-800 bg-white/80 p-3 rounded-xl border border-amber-200/80 space-y-1">
                <span className="font-semibold block text-slate-900">How to activate your Gemini API Key:</span>
                <p>1. Open the project root <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[11px]">.env</code> file (or AI Studio Secrets).</p>
                <p>2. Set your valid key: <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[11px]">GEMINI_API_KEY=&quot;AIzaSy...&quot;</code></p>
                <p>3. Return here and click <strong>Generate</strong>. The backend keeps your key 100% secure.</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-amber-600 hover:text-amber-800 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 1: Input Section */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
              Step 1
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Provide Study Material
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Upload textbook lecture notes (PDF) or paste syllabus text.
            </p>
          </div>

          {/* Sample quick-loads */}
          <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
            <span className="text-xs text-slate-400 font-medium mr-1">Load Demo:</span>
            {SAMPLE_MATERIALS.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleLoadSample(sample)}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 font-medium text-slate-700 transition-colors cursor-pointer"
              >
                {sample.id.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Title Input & File Upload Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Topic / Document Title
            </label>
            <input
              type="text"
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
              placeholder="e.g. DBMS Normalization, OS Concurrency..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm font-medium text-slate-900 bg-slate-50/50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Upload PDF (PyMuPDF)
            </label>
            <input
              type="file"
              accept=".pdf"
              ref={fileInputRef}
              onChange={handlePdfUpload}
              className="hidden"
              id="pdf-upload-input"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isExtractingPdf}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-slate-700 font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {isExtractingPdf ? (
                <>
                  <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                  <span>Extracting PDF...</span>
                </>
              ) : (
                <>
                  <FileUp className="w-4 h-4 text-blue-600" />
                  <span>Choose PDF File</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Extracted file pill info */}
        {pdfFileInfo && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="font-semibold">{pdfFileInfo.name}</span>
              <span className="text-blue-600">
                ({pdfFileInfo.pages} pages, {pdfFileInfo.words} words)
              </span>
            </div>
            <button
              onClick={() => {
                setPdfFileInfo(null);
                setMaterialText("");
              }}
              className="text-blue-700 hover:text-blue-900 font-semibold"
            >
              Clear
            </button>
          </div>
        )}

        {/* Text Area */}
        <div className="relative">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Study Material Content
          </label>
          <textarea
            rows={10}
            value={materialText}
            onChange={(e) => setMaterialText(e.target.value)}
            placeholder="Paste your syllabus, textbook chapter, lecture transcripts, or notes here..."
            className="w-full p-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm leading-relaxed text-slate-800 font-mono resize-y bg-slate-50/30"
          />

          {/* Counters & Reset */}
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 px-1">
            <div className="flex items-center gap-3">
              <span>{wordsCount} words</span>
              <span>•</span>
              <span>{charsCount} characters</span>
            </div>

            {materialText.length > 0 && (
              <button
                onClick={() => {
                  setMaterialText("");
                  setPdfFileInfo(null);
                }}
                className="text-slate-400 hover:text-red-600 font-medium transition-colors cursor-pointer"
              >
                Clear Text
              </button>
            )}
          </div>
        </div>
      </section>

      {/* STEP 2: AI Feature Selector Bar */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs uppercase tracking-wider font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
              Step 2
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Select AI Feature & Options
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Pick the specific study format you need right now, or generate everything at once.
            </p>
          </div>

          <button
            onClick={() => handleGenerate("all")}
            disabled={isLoading || isExtractingPdf}
            className="self-start sm:self-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm shadow-md flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02] disabled:opacity-60"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Generate Full Study Packet</span>
          </button>
        </div>

        {/* Feature Buttons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {[
            { id: "summarize", label: "Summarize", icon: FileText },
            { id: "explain", label: "Explain", icon: HelpCircle },
            { id: "key-points", label: "Key Points", icon: ListOrdered },
            { id: "terms", label: "Terms", icon: BookA },
            { id: "questions", label: "Quiz/MCQs", icon: CheckSquare },
            { id: "flashcards", label: "Flashcards", icon: Layers },
            { id: "revision", label: "Revision Sheet", icon: FileSpreadsheet },
            { id: "checklist", label: "Checklist", icon: ListTodo },
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = selectedFeature === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedFeature(item.id as FeatureType)}
                className={`p-3 rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                  isSelected
                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-center">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feature Sub-Options Configuration Panel */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
          {/* Options for Summarize */}
          {selectedFeature === "summarize" && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-600">Summary Detail:</span>
              {(["short", "medium", "detailed"] as const).map((len) => (
                <button
                  key={len}
                  onClick={() => setSummaryLength(len)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                    summaryLength === len
                      ? "bg-blue-600 text-white font-semibold"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          )}

          {/* Options for Explain */}
          {selectedFeature === "explain" && (
            <div className="flex-1 flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-600 shrink-0">
                Focus Question / Topic:
              </span>
              <input
                type="text"
                value={explainTopicInput}
                onChange={(e) => setExplainTopicInput(e.target.value)}
                placeholder="Leave blank to explain core topic, or specify (e.g. 'Explain 3NF with an example')..."
                className="w-full max-w-md px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Options for Quiz / Questions */}
          {selectedFeature === "questions" && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-600">Difficulty:</span>
              {(["Easy", "Medium", "Hard"] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => setQuizDifficulty(diff)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    quizDifficulty === diff
                      ? "bg-blue-600 text-white font-semibold"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          )}

          {/* Options for Flashcards / Others */}
          {selectedFeature === "flashcards" && (
            <div className="text-xs text-slate-600 font-medium">
              Generating active-recall cards with flip controls and shuffle modes.
            </div>
          )}

          {selectedFeature === "revision" && (
            <div className="text-xs text-slate-600 font-medium">
              Creates a high-density 1-page cheat sheet for rapid exam revision.
            </div>
          )}

          {selectedFeature === "terms" && (
            <div className="text-xs text-slate-600 font-medium">
              Extracts core vocabulary, acronyms, and clean student definitions.
            </div>
          )}

          {selectedFeature === "key-points" && (
            <div className="text-xs text-slate-600 font-medium">
              Extracts Definitions, Concepts, Properties, Examples, and Applications.
            </div>
          )}

          {selectedFeature === "checklist" && (
            <div className="text-xs text-slate-600 font-medium">
              Creates a step-by-step checklist with High/Medium/Low priorities.
            </div>
          )}

          {/* Main Generate Button */}
          <button
            onClick={() => handleGenerate(selectedFeature)}
            disabled={isLoading || isExtractingPdf}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02] disabled:opacity-60 ml-auto"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate {selectedFeature.replace("-", " ").toUpperCase()}</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Loading Indicator State */}
      {isLoading && (
        <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-4 shadow-sm animate-pulse">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <RefreshCw className="w-8 h-8 animate-spin" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">
              Gemini AI is analyzing your study material...
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Extracting concepts, formatting structured educational answers, and verifying constraints.
            </p>
          </div>
        </div>
      )}

      {/* STEP 3 & 4: STRUCTURED RESULTS SECTION */}
      {hasAnyResults && (
        <section ref={resultsRef} className="space-y-6">
          {/* Action Bar for Generated Study Packet */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div>
              <span className="text-xs uppercase tracking-wider text-blue-400 font-semibold block">
                Study Result
              </span>
              <h3 className="font-bold text-lg text-white">
                {documentTitle || studyPacket.title || "Study Material"}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleSaveToLocalStorage}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Bookmark className="w-4 h-4" />
                <span>Save to My Notes</span>
              </button>

              <button
                onClick={handleExportPdf}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                title="Export clean, printable PDF with jsPDF"
              >
                <FileDown className="w-4 h-4" />
                <span>Export PDF</span>
              </button>

              <button
                onClick={handleDownloadTxt}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs sm:text-sm border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download .TXT</span>
              </button>

              <button
                onClick={handlePrint}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs sm:text-sm border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / PDF</span>
              </button>

              <button
                onClick={handleCopyAll}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs sm:text-sm border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </button>
            </div>
          </div>

          {/* Results Navigation Tabs (if packet contains multiple sections) */}
          <div className="flex overflow-x-auto gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200 scrollbar-none">
            {studyPacket.summary && (
              <button
                onClick={() => setSelectedFeature("summarize")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFeature === "summarize"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Summary
              </button>
            )}
            {studyPacket.explain && (
              <button
                onClick={() => setSelectedFeature("explain")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFeature === "explain"
                    ? "bg-white text-purple-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Explanation
              </button>
            )}
            {studyPacket.keyPoints && (
              <button
                onClick={() => setSelectedFeature("key-points")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFeature === "key-points"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Key Points
              </button>
            )}
            {studyPacket.terms && (
              <button
                onClick={() => setSelectedFeature("terms")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFeature === "terms"
                    ? "bg-white text-amber-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Terms & Definitions
              </button>
            )}
            {studyPacket.questions && (
              <button
                onClick={() => setSelectedFeature("questions")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFeature === "questions"
                    ? "bg-white text-rose-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Quiz & Questions
              </button>
            )}
            {studyPacket.flashcards && (
              <button
                onClick={() => setSelectedFeature("flashcards")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFeature === "flashcards"
                    ? "bg-white text-cyan-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Flashcards
              </button>
            )}
            {studyPacket.revisionSheet && (
              <button
                onClick={() => setSelectedFeature("revision")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFeature === "revision"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Revision Sheet
              </button>
            )}
            {studyPacket.checklist && (
              <button
                onClick={() => setSelectedFeature("checklist")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedFeature === "checklist"
                    ? "bg-white text-teal-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Checklist
              </button>
            )}
          </div>

          {/* 1. SUMMARY CARD */}
          {selectedFeature === "summarize" && studyPacket.summary && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {studyPacket.summary.title || "Conceptual Summary"}
                    </h3>
                    <span className="text-xs text-slate-500">
                      Summary Level: {summaryLength.toUpperCase()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(studyPacket.summary?.summary || "")}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-600 flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Summary</span>
                </button>
              </div>

              <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed space-y-4">
                {studyPacket.summary.summary.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {studyPacket.summary.keyPoints && studyPacket.summary.keyPoints.length > 0 && (
                <div className="pt-6 border-t border-slate-100 space-y-3">
                  <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
                    Core Takeaways
                  </h4>
                  <ul className="space-y-2">
                    {studyPacket.summary.keyPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* 2. EXPLANATION CARD */}
          {selectedFeature === "explain" && studyPacket.explain && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Understanding: {studyPacket.explain.topic}
                  </h3>
                  <span className="text-xs text-purple-600 font-semibold">
                    Intuition & Real-World Mechanics
                  </span>
                </div>
              </div>

              {/* Simple Explanation */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Intuitive Breakdown
                </h4>
                <div className="p-5 rounded-xl bg-purple-50/40 border border-purple-100 text-slate-800 leading-relaxed text-sm">
                  {studyPacket.explain.simpleExplanation}
                </div>
              </div>

              {/* Real World Example */}
              {studyPacket.explain.realWorldExample && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Real-World Analogy / Application
                  </h4>
                  <div className="p-5 rounded-xl bg-amber-50/50 border border-amber-200 text-amber-950 leading-relaxed text-sm">
                    {studyPacket.explain.realWorldExample}
                  </div>
                </div>
              )}

              {/* Key Idea */}
              {studyPacket.explain.keyIdea && (
                <div className="p-4 rounded-xl bg-slate-900 text-white flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      The Big Idea
                    </span>
                    <p className="text-sm font-medium leading-relaxed">
                      {studyPacket.explain.keyIdea}
                    </p>
                  </div>
                </div>
              )}

              {/* Important Points */}
              {studyPacket.explain.importantPoints && studyPacket.explain.importantPoints.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Key Points to Remember for Exams
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {studyPacket.explain.importantPoints.map((pt, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2"
                      >
                        <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span className="mt-0.5">{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. KEY POINTS CARD */}
          {selectedFeature === "key-points" && studyPacket.keyPoints && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                    <ListOrdered className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {studyPacket.keyPoints.title || "Categorized Key Points"}
                    </h3>
                    <span className="text-xs text-slate-500">
                      High-yield exam concepts broken down by role
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {studyPacket.keyPoints.points.length} Points Extracted
                </span>
              </div>

              <div className="space-y-4">
                {studyPacket.keyPoints.points.map((item, idx) => {
                  const categoryBadgeColor = {
                    Definition: "bg-blue-100 text-blue-800 border-blue-200",
                    "Main Concept": "bg-purple-100 text-purple-800 border-purple-200",
                    "Important Property": "bg-amber-100 text-amber-800 border-amber-200",
                    Example: "bg-teal-100 text-teal-800 border-teal-200",
                    Application: "bg-emerald-100 text-emerald-800 border-emerald-200",
                  }[item.category] || "bg-slate-100 text-slate-800 border-slate-200";

                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 hover:border-emerald-300 transition-colors space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${categoryBadgeColor}`}>
                          {item.category}
                        </span>
                        <h4 className="font-semibold text-sm text-slate-900">
                          {item.point}
                        </h4>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-1">
                        {item.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. IMPORTANT TERMS CARD */}
          {selectedFeature === "terms" && studyPacket.terms && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                    <BookA className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Technical Terms & Definitions
                    </h3>
                    <span className="text-xs text-slate-500">
                      Clean terminology glossary for college revision
                    </span>
                  </div>
                </div>

                {/* Filter terms */}
                <input
                  type="text"
                  value={termSearchQuery}
                  onChange={(e) => setTermSearchQuery(e.target.value)}
                  placeholder="Filter terms..."
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs w-full sm:w-56 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studyPacket.terms.terms
                  .filter((t) =>
                    termSearchQuery
                      ? t.term.toLowerCase().includes(termSearchQuery.toLowerCase()) ||
                        t.definition.toLowerCase().includes(termSearchQuery.toLowerCase())
                      : true
                  )
                  .map((termItem, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-amber-300 hover:shadow-xs transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900 font-mono">
                          {termItem.term}
                        </span>
                        <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          Term
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {termItem.definition}
                      </p>
                      {termItem.contextOrExample && (
                        <div className="text-xs text-slate-500 italic pt-1 border-t border-slate-100">
                          e.g., {termItem.contextOrExample}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 5. PRACTICE QUIZ & QUESTIONS */}
          {selectedFeature === "questions" && studyPacket.questions && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
                    <CheckSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Practice Questions & Exam MCQs
                    </h3>
                    <span className="text-xs text-slate-500">
                      Difficulty: {quizDifficulty} • Interactive answer evaluation
                    </span>
                  </div>
                </div>

                {/* Score badge if student took quiz */}
                {Object.keys(quizUserAnswers).length > 0 && (
                  <div className="px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center gap-2">
                    <span>
                      Score:{" "}
                      {
                        studyPacket.questions.mcqs.filter(
                          (q) => quizUserAnswers[q.id] === q.correctAnswer
                        ).length
                      }{" "}
                      / {studyPacket.questions.mcqs.length}
                    </span>
                    <button
                      onClick={() => setQuizUserAnswers({})}
                      className="text-slate-400 hover:text-white underline ml-1"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>

              {/* MCQs Section */}
              {studyPacket.questions.mcqs && studyPacket.questions.mcqs.length > 0 && (
                <div className="space-y-6">
                  <h4 className="font-bold text-sm uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Part 1: Multiple Choice Questions (Click an option to test yourself)
                  </h4>

                  <div className="space-y-6">
                    {studyPacket.questions.mcqs.map((mcq, qIdx) => {
                      const selected = quizUserAnswers[mcq.id];
                      const isAnswered = selected !== undefined;
                      const isCorrect = selected === mcq.correctAnswer;

                      return (
                        <div
                          key={mcq.id}
                          className="p-5 rounded-xl border border-slate-200 bg-slate-50/40 space-y-4"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <h5 className="font-semibold text-sm text-slate-900">
                              <span className="font-bold text-rose-600 mr-1.5">
                                Q{qIdx + 1}.
                              </span>
                              {mcq.question}
                            </h5>
                            {isAnswered && (
                              <span
                                className={`text-xs font-bold px-2 py-0.5 rounded-md shrink-0 ${
                                  isCorrect
                                    ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                    : "bg-red-100 text-red-800 border border-red-200"
                                }`}
                              >
                                {isCorrect ? "Correct!" : "Incorrect"}
                              </span>
                            )}
                          </div>

                          {/* Options Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {(["A", "B", "C", "D"] as const).map((letter) => {
                              const optionText = mcq.options[letter];
                              const isThisSelected = selected === letter;
                              const isThisCorrect = mcq.correctAnswer === letter;

                              let btnClass = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                              if (isAnswered) {
                                if (isThisCorrect) {
                                  btnClass = "bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold";
                                } else if (isThisSelected && !isCorrect) {
                                  btnClass = "bg-red-50 border-red-300 text-red-800 line-through";
                                } else {
                                  btnClass = "bg-white border-slate-200 text-slate-400 opacity-60";
                                }
                              }

                              return (
                                <button
                                  key={letter}
                                  onClick={() =>
                                    setQuizUserAnswers((prev) => ({
                                      ...prev,
                                      [mcq.id]: letter,
                                    }))
                                  }
                                  className={`p-3 rounded-lg border text-xs text-left flex items-start gap-2 transition-all cursor-pointer ${btnClass}`}
                                >
                                  <span className="font-bold font-mono shrink-0">
                                    {letter})
                                  </span>
                                  <span>{optionText}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Explanation (Shown once answered) */}
                          {isAnswered && (
                            <div className="p-3 rounded-lg bg-blue-50/80 border border-blue-200 text-xs text-blue-900 space-y-1">
                              <span className="font-bold block">
                                Correct Answer: Option {mcq.correctAnswer}
                              </span>
                              <p className="leading-relaxed">{mcq.explanation}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Short Answer Questions Section */}
              {studyPacket.questions.shortAnswers && studyPacket.questions.shortAnswers.length > 0 && (
                <div className="space-y-6 pt-6 border-t border-slate-200">
                  <h4 className="font-bold text-sm uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    Part 2: Short Answer University Questions
                  </h4>

                  <div className="space-y-4">
                    {studyPacket.questions.shortAnswers.map((sq, idx) => {
                      const isRevealed = Boolean(revealedShortAnswers[sq.id]);
                      return (
                        <div
                          key={sq.id}
                          className="p-5 rounded-xl border border-slate-200 bg-slate-50/30 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <h5 className="font-semibold text-sm text-slate-900">
                              <span className="font-bold text-indigo-600 mr-1.5">
                                Q{idx + 1}.
                              </span>
                              {sq.question}
                            </h5>
                            <button
                              onClick={() =>
                                setRevealedShortAnswers((prev) => ({
                                  ...prev,
                                  [sq.id]: !prev[sq.id],
                                }))
                              }
                              className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-600 flex items-center gap-1 shrink-0"
                            >
                              {isRevealed ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  <span>Hide Answer</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5 text-blue-600" />
                                  <span>Show Model Answer</span>
                                </>
                              )}
                            </button>
                          </div>

                          {isRevealed && (
                            <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200 text-xs text-indigo-950 space-y-2 animate-fade-in">
                              <div>
                                <span className="font-bold text-indigo-900 block mb-1">
                                  Model Answer:
                                </span>
                                <p className="leading-relaxed">{sq.expectedAnswer}</p>
                              </div>
                              {sq.keyPointsToMention && sq.keyPointsToMention.length > 0 && (
                                <div className="pt-2 border-t border-indigo-200/60">
                                  <span className="font-semibold text-indigo-900 block mb-1">
                                    Key concepts the examiner expects:
                                  </span>
                                  <ul className="list-disc pl-4 space-y-0.5">
                                    {sq.keyPointsToMention.map((kp, kIdx) => (
                                      <li key={kIdx}>{kp}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. FLASHCARDS CARD */}
          {selectedFeature === "flashcards" && studyPacket.flashcards && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-600">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Active Recall Flashcards
                    </h3>
                    <span className="text-xs text-slate-500">
                      Card {currentFlashcardIndex + 1} of {studyPacket.flashcards.flashcards.length} • Click card to flip
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (!studyPacket.flashcards) return;
                      const shuffled = [...studyPacket.flashcards.flashcards].sort(
                        () => Math.random() - 0.5
                      );
                      setStudyPacket({
                        ...studyPacket,
                        flashcards: { flashcards: shuffled },
                      });
                      setCurrentFlashcardIndex(0);
                      setIsFlashcardFlipped(false);
                      showToast("Shuffled flashcards!");
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1.5"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Shuffle</span>
                  </button>
                </div>
              </div>

              {/* 3D Flipping Flashcard Container */}
              {studyPacket.flashcards.flashcards.length > 0 && (
                <div className="max-w-xl mx-auto space-y-4">
                  {(() => {
                    const card = studyPacket.flashcards.flashcards[currentFlashcardIndex];
                    const isMastered = Boolean(flashcardMastery[card.id]);

                    return (
                      <div
                        onClick={() => setIsFlashcardFlipped(!isFlashcardFlipped)}
                        className="relative min-h-[260px] p-8 rounded-3xl border-2 border-slate-200 bg-gradient-to-b from-white to-slate-50 shadow-md hover:shadow-xl hover:border-blue-400 transition-all duration-300 flex flex-col justify-between cursor-pointer select-none group"
                      >
                        {/* Header bar inside card */}
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            {isFlashcardFlipped ? "Answer (Back)" : "Question (Front)"}
                          </span>
                          {card.category && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                              {card.category}
                            </span>
                          )}
                        </div>

                        {/* Card Center Content */}
                        <div className="my-auto py-4 text-center">
                          {isFlashcardFlipped ? (
                            <p className="text-base sm:text-lg font-medium text-slate-800 leading-relaxed animate-fade-in">
                              {card.back}
                            </p>
                          ) : (
                            <h4 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug animate-fade-in">
                              {card.front}
                            </h4>
                          )}
                        </div>

                        {/* Footer prompt */}
                        <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-100">
                          <span>Click anywhere to flip</span>
                          <span className="text-blue-600 font-semibold group-hover:underline">
                            {isFlashcardFlipped ? "See Question ↺" : "Reveal Answer ↺"}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Navigation controls */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => {
                        setIsFlashcardFlipped(false);
                        setCurrentFlashcardIndex((prev) =>
                          prev > 0 ? prev - 1 : studyPacket.flashcards!.flashcards.length - 1
                        );
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-2xs"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>

                    {/* Mastered toggle */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const cardId = studyPacket.flashcards!.flashcards[currentFlashcardIndex].id;
                        setFlashcardMastery((prev) => ({
                          ...prev,
                          [cardId]: !prev[cardId],
                        }));
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border ${
                        flashcardMastery[studyPacket.flashcards.flashcards[currentFlashcardIndex].id]
                          ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        {flashcardMastery[studyPacket.flashcards.flashcards[currentFlashcardIndex].id]
                          ? "Mastered!"
                          : "Mark Mastered"}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        setIsFlashcardFlipped(false);
                        setCurrentFlashcardIndex((prev) =>
                          prev < studyPacket.flashcards!.flashcards.length - 1 ? prev + 1 : 0
                        );
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shadow-2xs"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. REVISION SHEET CARD */}
          {selectedFeature === "revision" && studyPacket.revisionSheet && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Rapid Revision Sheet: {studyPacket.revisionSheet.topic}
                    </h3>
                    <span className="text-xs text-slate-500">
                      High-density cheat sheet engineered for pre-exam review
                    </span>
                  </div>
                </div>

                <button
                  onClick={handlePrint}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Cheat Sheet</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Core Definitions */}
                {studyPacket.revisionSheet.definitions.length > 0 && (
                  <div className="p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                      <BookA className="w-3.5 h-3.5" />
                      <span>Essential Definitions</span>
                    </h4>
                    <div className="space-y-2">
                      {studyPacket.revisionSheet.definitions.map((def, idx) => (
                        <div key={idx} className="text-xs">
                          <span className="font-bold text-slate-900 font-mono">
                            {def.term}:{" "}
                          </span>
                          <span className="text-slate-700">{def.definition}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Concepts */}
                {studyPacket.revisionSheet.keyConcepts.length > 0 && (
                  <div className="p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Fundamental Principles</span>
                    </h4>
                    <ul className="space-y-1.5">
                      {studyPacket.revisionSheet.keyConcepts.map((kc, idx) => (
                        <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                          <span className="text-blue-500 font-bold">•</span>
                          <span>{kc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Formulas or Rules */}
                {studyPacket.revisionSheet.formulasOrRules.length > 0 && (
                  <div className="p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                      <ListOrdered className="w-3.5 h-3.5" />
                      <span>Formulas & Operational Rules</span>
                    </h4>
                    <ul className="space-y-1.5">
                      {studyPacket.revisionSheet.formulasOrRules.map((rule, idx) => (
                        <li key={idx} className="text-xs text-slate-700 font-mono bg-white p-2 rounded-lg border border-slate-200">
                          {rule}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Exam Tips & Traps */}
                {studyPacket.revisionSheet.examTips.length > 0 && (
                  <div className="p-5 rounded-xl bg-amber-50/40 border border-amber-200 space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Exam Traps & Memory Aids</span>
                    </h4>
                    <ul className="space-y-1.5">
                      {studyPacket.revisionSheet.examTips.map((tip, idx) => (
                        <li key={idx} className="text-xs text-amber-950 flex items-start gap-2">
                          <span className="font-bold text-amber-600">!</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Common Exam Questions */}
              {studyPacket.revisionSheet.commonExamQuestions.length > 0 && (
                <div className="p-5 rounded-xl bg-slate-900 text-white space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-blue-400">
                    Typical University Exam Questions on this Topic
                  </h4>
                  <div className="space-y-2">
                    {studyPacket.revisionSheet.commonExamQuestions.map((eq, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                        <span className="font-bold text-blue-400">{idx + 1}.</span>
                        <span>{eq}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 8. STUDY CHECKLIST CARD */}
          {selectedFeature === "checklist" && studyPacket.checklist && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600">
                    <ListTodo className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {studyPacket.checklist.title || "Study Action Checklist"}
                    </h3>
                    <span className="text-xs text-slate-500">
                      Interactive tasks with auto-saving progress
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                {(() => {
                  const total = studyPacket.checklist.checklist.length;
                  const completed = studyPacket.checklist.checklist.filter((i) => i.completed).length;
                  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

                  return (
                    <div className="flex items-center gap-3">
                      <div className="w-32 bg-slate-200 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-teal-600 h-2.5 rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-teal-700">
                        {completed}/{total} ({pct}%)
                      </span>
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-2.5">
                {studyPacket.checklist.checklist.map((item) => {
                  const priorityColor = {
                    High: "bg-red-50 text-red-700 border-red-200",
                    Medium: "bg-amber-50 text-amber-700 border-amber-200",
                    Low: "bg-blue-50 text-blue-700 border-blue-200",
                  }[item.priority] || "bg-slate-50 text-slate-700 border-slate-200";

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleToggleChecklist(item.id)}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        item.completed
                          ? "bg-slate-50 border-slate-200 opacity-60 line-through"
                          : "bg-white border-slate-200 hover:border-teal-300 hover:shadow-2xs"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleChecklist(item.id)}
                          className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 cursor-pointer"
                        />
                        <span className="text-sm font-medium text-slate-800">
                          {item.task}
                        </span>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md border shrink-0 ${priorityColor}`}>
                        {item.priority}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
