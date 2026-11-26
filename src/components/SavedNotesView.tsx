import React, { useState, useEffect } from "react";
import {
  Bookmark,
  Trash2,
  Edit2,
  Check,
  X,
  FileText,
  Download,
  Printer,
  Search,
  ExternalLink,
  BookOpen,
  Calendar,
  Layers,
  CheckSquare,
  FileDown,
} from "lucide-react";
import { SavedStudyNote } from "../types/study";
import { storageService } from "../services/storageService";
import {
  formatStudyPacketAsText,
  downloadTextFile,
  printStudyContent,
  exportStudyPacketAsPdf,
} from "../utils/downloadUtils";

interface SavedNotesViewProps {
  onOpenNoteInWorkspace: (note: SavedStudyNote) => void;
  onNotesCountChanged?: () => void;
}

export const SavedNotesView: React.FC<SavedNotesViewProps> = ({
  onOpenNoteInWorkspace,
  onNotesCountChanged,
}) => {
  const [notes, setNotes] = useState<SavedStudyNote[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitleValue, setEditTitleValue] = useState("");
  const [selectedNoteForPreview, setSelectedNoteForPreview] = useState<SavedStudyNote | null>(null);

  const loadNotes = () => {
    const loaded = storageService.getNotes();
    setNotes(loaded);
    if (onNotesCountChanged) onNotesCountChanged();
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this saved study note from your local storage?")) {
      storageService.deleteNote(id);
      loadNotes();
      if (selectedNoteForPreview?.id === id) {
        setSelectedNoteForPreview(null);
      }
    }
  };

  const handleStartRename = (note: SavedStudyNote, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(note.id);
    setEditTitleValue(note.title);
  };

  const handleSaveRename = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editTitleValue.trim()) {
      storageService.renameNote(id, editTitleValue.trim());
      loadNotes();
      if (selectedNoteForPreview?.id === id) {
        setSelectedNoteForPreview({
          ...selectedNoteForPreview,
          title: editTitleValue.trim(),
        });
      }
    }
    setEditingId(null);
  };

  const handleCancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleDownload = (note: SavedStudyNote, e: React.MouseEvent) => {
    e.stopPropagation();
    const txt = formatStudyPacketAsText(note);
    const fname = `${note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-notes.txt`;
    downloadTextFile(fname, txt);
  };

  const handleExportPdf = (note: SavedStudyNote, e: React.MouseEvent) => {
    e.stopPropagation();
    exportStudyPacketAsPdf(note);
  };

  const handlePrint = (note: SavedStudyNote, e: React.MouseEvent) => {
    e.stopPropagation();
    const html = `
      <h2>${note.title}</h2>
      <p style="color: #6b7280; font-size: 0.85rem;">Saved on ${new Date(note.createdAt).toLocaleString()} • Source: ${note.sourceName}</p>
      ${note.summary ? `<div class="card"><h3>Summary</h3><p>${note.summary.summary}</p></div>` : ""}
      ${note.keyPoints ? `<div class="card"><h3>Key Points</h3><ul>${note.keyPoints.points.map(p => `<li><strong>[${p.category}] ${p.point}:</strong> ${p.detail}</li>`).join("")}</ul></div>` : ""}
      ${note.importantTerms ? `<div class="card"><h3>Important Terms</h3><ul>${note.importantTerms.terms.map(t => `<li><strong>${t.term}:</strong> ${t.definition}</li>`).join("")}</ul></div>` : ""}
    `;
    printStudyContent(note.title, html);
  };

  const filteredNotes = notes.filter((n) => {
    const q = searchQuery.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.sourceName.toLowerCase().includes(q) ||
      (n.summary?.summary && n.summary.summary.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8 pb-16">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <span className="text-xs uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
            Local Storage
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            My Study Material
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            All your generated study sheets, flashcards, and quizzes saved in your browser.
          </p>
        </div>

        {/* Search filter */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved materials..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
          />
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-300 max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Bookmark className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">
              No saved study notes yet
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Upload a PDF or paste notes in the Study Workspace, then click &quot;Save to My Notes&quot; to keep your revision material permanently here in Local Storage.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Notes List Column */}
          <div className="lg:col-span-1 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
              <span>Saved Notes ({filteredNotes.length})</span>
            </div>

            <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
              {filteredNotes.map((note) => {
                const isSelected = selectedNoteForPreview?.id === note.id;
                const isEditing = editingId === note.id;

                return (
                  <div
                    key={note.id}
                    onClick={() => setSelectedNoteForPreview(note)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                      isSelected
                        ? "bg-blue-50/70 border-blue-500 shadow-xs"
                        : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-2xs"
                    }`}
                  >
                    {/* Title & Edit */}
                    <div className="flex items-start justify-between gap-2">
                      {isEditing ? (
                        <div className="flex items-center gap-1 w-full" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={editTitleValue}
                            onChange={(e) => setEditTitleValue(e.target.value)}
                            className="w-full px-2 py-1 text-xs rounded border border-blue-400 bg-white"
                            autoFocus
                          />
                          <button
                            onClick={(e) => handleSaveRename(note.id, e)}
                            className="p-1 text-emerald-600 hover:text-emerald-800"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancelRename}
                            className="p-1 text-slate-400 hover:text-slate-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">
                          {note.title}
                        </h4>
                      )}

                      {!isEditing && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={(e) => handleStartRename(note, e)}
                            className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                            title="Rename"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDelete(note.id, e)}
                            className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Metadata & Tag Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span className="flex items-center gap-1 text-slate-400">
                        <Calendar className="w-3 h-3" />
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span className="truncate max-w-[120px] text-slate-500">
                        {note.sourceName}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 text-[11px] font-semibold text-slate-600">
                      {note.summary && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                          Summary
                        </span>
                      )}
                      {note.questions && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                          Quiz
                        </span>
                      )}
                      {note.flashcards && (
                        <span className="px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800">
                          {note.flashcards.flashcards.length} Cards
                        </span>
                      )}
                      {note.revisionSheet && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">
                          Revision Sheet
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Note Preview & Actions Column */}
          <div className="lg:col-span-2">
            {selectedNoteForPreview ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
                {/* Header inside preview */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                      Saved Study Packet
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                      {selectedNoteForPreview.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Source: {selectedNoteForPreview.sourceName} • Created on{" "}
                      {new Date(selectedNoteForPreview.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onOpenNoteInWorkspace(selectedNoteForPreview)}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open in Study Workspace</span>
                    </button>

                    <button
                      onClick={(e) => handleExportPdf(selectedNoteForPreview, e)}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                      title="Export clean, multi-page PDF using jsPDF"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Export PDF</span>
                    </button>

                    <button
                      onClick={(e) => handleDownload(selectedNoteForPreview, e)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download .TXT</span>
                    </button>

                    <button
                      onClick={(e) => handlePrint(selectedNoteForPreview, e)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                {/* Content preview sections */}
                <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                  {/* Summary */}
                  {selectedNoteForPreview.summary && (
                    <div className="space-y-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                        <FileText className="w-4 h-4" />
                        <span>Summary</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                        {selectedNoteForPreview.summary.summary}
                      </p>
                    </div>
                  )}

                  {/* Key Points */}
                  {selectedNoteForPreview.keyPoints && (
                    <div className="space-y-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-700">
                        Key Points
                      </h4>
                      <div className="space-y-2">
                        {selectedNoteForPreview.keyPoints.points.map((pt, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 text-xs"
                          >
                            <span className="font-bold text-slate-900 mr-2">
                              [{pt.category}] {pt.point}
                            </span>
                            <span className="text-slate-600">{pt.detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Terms */}
                  {selectedNoteForPreview.importantTerms && (
                    <div className="space-y-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-amber-700">
                        Important Terms
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedNoteForPreview.importantTerms.terms.map((t, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-1"
                          >
                            <span className="font-bold text-slate-900 block">
                              {t.term}
                            </span>
                            <p className="text-slate-600">{t.definition}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Flashcards preview */}
                  {selectedNoteForPreview.flashcards && (
                    <div className="space-y-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-cyan-700 flex items-center gap-1.5">
                        <Layers className="w-4 h-4" />
                        <span>Flashcards ({selectedNoteForPreview.flashcards.flashcards.length})</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedNoteForPreview.flashcards.flashcards.map((fc, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl border border-slate-200 bg-cyan-50/20 text-xs space-y-1.5"
                          >
                            <span className="font-bold text-slate-900 block">
                              Q: {fc.front}
                            </span>
                            <p className="text-slate-600 border-t border-slate-200/60 pt-1">
                              A: {fc.back}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quiz preview */}
                  {selectedNoteForPreview.questions && selectedNoteForPreview.questions.mcqs.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                        <CheckSquare className="w-4 h-4" />
                        <span>Exam MCQs ({selectedNoteForPreview.questions.mcqs.length})</span>
                      </h4>
                      <div className="space-y-2">
                        {selectedNoteForPreview.questions.mcqs.map((q, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-1"
                          >
                            <span className="font-semibold text-slate-900 block">
                              Q{idx + 1}: {q.question}
                            </span>
                            <span className="text-emerald-700 font-bold block">
                              Correct: {q.correctAnswer}) {q.options[q.correctAnswer]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500">
                <p className="text-sm">Select any note from the list on the left to view its complete study packet, download, or print.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
