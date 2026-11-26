import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { HeroDashboard } from "./components/HeroDashboard";
import { StudyWorkspace } from "./components/StudyWorkspace";
import { SavedNotesView } from "./components/SavedNotesView";
import { AboutView } from "./components/AboutView";
import { FeatureType, SavedStudyNote } from "./types/study";
import { storageService } from "./services/storageService";
import { apiService, BackendStatus } from "./services/apiService";
import { SampleTopic } from "./data/sampleMaterials";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"home" | "study" | "saved" | "about">("home");
  const [savedCount, setSavedCount] = useState<number>(0);
  const [backendStatus, setBackendStatus] = useState<BackendStatus | null>(null);

  // Workspace initial params when navigated from Dashboard or Saved notes
  const [workspaceInitialFeature, setWorkspaceInitialFeature] = useState<FeatureType>("summarize");
  const [workspaceInitialMaterial, setWorkspaceInitialMaterial] = useState<string>("");
  const [workspaceInitialTitle, setWorkspaceInitialTitle] = useState<string>("");

  const refreshSavedCount = () => {
    const notes = storageService.getNotes();
    setSavedCount(notes.length);
  };

  useEffect(() => {
    refreshSavedCount();
    apiService.checkStatus().then((status) => {
      setBackendStatus(status);
    });
  }, []);

  const handleStartUpload = () => {
    setCurrentTab("study");
  };

  const handleStartPaste = () => {
    setCurrentTab("study");
  };

  const handleViewSaved = () => {
    setCurrentTab("saved");
  };

  const handleSelectFeature = (featKey: string) => {
    setWorkspaceInitialFeature(featKey as FeatureType);
    setCurrentTab("study");
  };

  const handleLoadSample = (sample: SampleTopic) => {
    setWorkspaceInitialMaterial(sample.text);
    setWorkspaceInitialTitle(sample.title);
    setCurrentTab("study");
  };

  const handleOpenNoteInWorkspace = (note: SavedStudyNote) => {
    setWorkspaceInitialTitle(note.title);
    if (note.originalTextSnippet) {
      setWorkspaceInitialMaterial(note.originalTextSnippet);
    }
    setCurrentTab("study");
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        savedCount={savedCount}
        backendStatus={backendStatus}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {currentTab === "home" && (
          <HeroDashboard
            onStartUpload={handleStartUpload}
            onStartPaste={handleStartPaste}
            onViewSaved={handleViewSaved}
            onSelectFeature={handleSelectFeature}
            onLoadSample={handleLoadSample}
            savedCount={savedCount}
          />
        )}

        {currentTab === "study" && (
          <StudyWorkspace
            initialFeature={workspaceInitialFeature}
            initialMaterial={workspaceInitialMaterial}
            initialTitle={workspaceInitialTitle}
            onSavedNoteAdded={refreshSavedCount}
          />
        )}

        {currentTab === "saved" && (
          <SavedNotesView
            onOpenNoteInWorkspace={handleOpenNoteInWorkspace}
            onNotesCountChanged={refreshSavedCount}
          />
        )}

        {currentTab === "about" && <AboutView />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <span className="font-semibold text-slate-800">AI Study Assistant</span> —
            Learn. Understand. Revise. Practice.
          </div>
          <div className="flex items-center gap-4">
            <span>Second-Year Computer Engineering Project</span>
            <span>•</span>
            <span>Gemini API (Server-Side)</span>
            <span>•</span>
            <span>Local Storage</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
