import {
  SummaryData,
  ExplainData,
  KeyPointsData,
  TermsData,
  QuestionsData,
  FlashcardsData,
  RevisionSheetData,
  ChecklistData,
  StudyPacket,
} from "../types/study";

export interface BackendStatus {
  success: boolean;
  service: string;
  isConfigured: boolean;
  model: string;
}

export interface PdfExtractResponse {
  success: boolean;
  filename: string;
  text: string;
  numPages: number;
  wordCount: number;
  characterCount: number;
  error?: string;
}

class ApiService {
  /**
   * Check backend health and whether GEMINI_API_KEY is configured on the server.
   */
  async checkStatus(): Promise<BackendStatus> {
    try {
      const res = await fetch("/api/ai/status");
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }
      return await res.json();
    } catch {
      return {
        success: false,
        service: "AI Study Assistant Backend (Offline)",
        isConfigured: false,
        model: "gemini-3.8-flash",
      };
    }
  }

  /**
   * Upload and extract text from a PDF file using the backend.
   */
  async extractPdf(file: File): Promise<PdfExtractResponse> {
    // 20MB client check before sending
    if (file.size > 20 * 1024 * 1024) {
      throw new Error("File too large. Please select a PDF smaller than 20MB.");
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          const res = await fetch("/api/extract-pdf", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              pdfBase64: base64Data,
              filename: file.name,
            }),
          });

          const data = await res.json();
          if (!res.ok || !data.success) {
            throw new Error(data.error || "Failed to extract text from PDF.");
          }
          resolve(data);
        } catch (err: unknown) {
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      };

      reader.onerror = () => {
        reject(new Error("Failed to read PDF file from disk."));
      };

      reader.readAsDataURL(file);
    });
  }

  private async callAiEndpoint<T>(
    endpoint: string,
    payload: Record<string, unknown>
  ): Promise<T> {
    const res = await fetch(`/api/ai/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      const errorMsg = json.error || "AI service is temporarily unavailable. Please try again.";
      throw new Error(errorMsg);
    }

    return json.data as T;
  }

  async summarize(
    text: string,
    length: "short" | "medium" | "detailed" = "medium"
  ): Promise<SummaryData> {
    return this.callAiEndpoint<SummaryData>("summarize", { text, length });
  }

  async explain(text: string, topic?: string): Promise<ExplainData> {
    return this.callAiEndpoint<ExplainData>("explain", { text, topic });
  }

  async getKeyPoints(text: string): Promise<KeyPointsData> {
    return this.callAiEndpoint<KeyPointsData>("key-points", { text });
  }

  async getTerms(text: string): Promise<TermsData> {
    return this.callAiEndpoint<TermsData>("terms", { text });
  }

  async getQuestions(
    text: string,
    difficulty: "Easy" | "Medium" | "Hard" = "Medium",
    count = 5
  ): Promise<QuestionsData> {
    return this.callAiEndpoint<QuestionsData>("questions", {
      text,
      difficulty,
      count,
    });
  }

  async getFlashcards(text: string, count = 8): Promise<FlashcardsData> {
    return this.callAiEndpoint<FlashcardsData>("flashcards", { text, count });
  }

  async getRevisionSheet(text: string): Promise<RevisionSheetData> {
    return this.callAiEndpoint<RevisionSheetData>("revision", { text });
  }

  async getChecklist(text: string): Promise<ChecklistData> {
    return this.callAiEndpoint<ChecklistData>("checklist", { text });
  }

  async generateAll(text: string): Promise<StudyPacket> {
    const raw = await this.callAiEndpoint<{
      summary: SummaryData;
      keyPoints: KeyPointsData;
      terms: TermsData;
      questions: QuestionsData;
      flashcards: FlashcardsData;
      revisionSheet: RevisionSheetData;
      checklist: ChecklistData;
    }>("generate-all", { text });

    return {
      title: raw.summary?.title || "Study Packet",
      summary: raw.summary,
      keyPoints: raw.keyPoints,
      terms: raw.terms,
      questions: raw.questions,
      flashcards: raw.flashcards,
      revisionSheet: raw.revisionSheet,
      checklist: raw.checklist,
    };
  }
}

export const apiService = new ApiService();
