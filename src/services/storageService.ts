import { SavedStudyNote } from "../types/study";

const STORAGE_KEY = "ai_study_assistant_saved_notes_v1";

export const storageService = {
  getNotes(): SavedStudyNote[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      return JSON.parse(data) as SavedStudyNote[];
    } catch (err) {
      console.error("Failed to load notes from Local Storage:", err);
      return [];
    }
  },

  getNoteById(id: string): SavedStudyNote | undefined {
    const notes = this.getNotes();
    return notes.find((n) => n.id === id);
  },

  saveNote(note: Omit<SavedStudyNote, "id" | "createdAt"> & { id?: string; createdAt?: string }): SavedStudyNote {
    const notes = this.getNotes();
    const id = note.id || `note_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const createdAt = note.createdAt || new Date().toISOString();

    const newNote: SavedStudyNote = {
      ...note,
      id,
      createdAt,
    };

    const existingIndex = notes.findIndex((n) => n.id === id);
    if (existingIndex >= 0) {
      notes[existingIndex] = newNote;
    } else {
      notes.unshift(newNote);
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (err) {
      console.error("Local Storage save failed:", err);
      throw new Error("Unable to save note. Local storage may be full.");
    }

    return newNote;
  },

  updateNote(id: string, updates: Partial<SavedStudyNote>): SavedStudyNote | null {
    const notes = this.getNotes();
    const index = notes.findIndex((n) => n.id === id);
    if (index === -1) return null;

    notes[index] = {
      ...notes[index],
      ...updates,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return notes[index];
  },

  renameNote(id: string, newTitle: string): boolean {
    const trimmed = newTitle.trim();
    if (!trimmed) return false;
    const note = this.updateNote(id, { title: trimmed });
    return note !== null;
  },

  deleteNote(id: string): boolean {
    const notes = this.getNotes();
    const filtered = notes.filter((n) => n.id !== id);
    if (filtered.length === notes.length) return false;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  },

  clearAllNotes(): void {
    localStorage.removeItem(STORAGE_KEY);
  },
};
