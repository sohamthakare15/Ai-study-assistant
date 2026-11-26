export type FeatureType =
  | "summarize"
  | "explain"
  | "key-points"
  | "terms"
  | "questions"
  | "flashcards"
  | "revision"
  | "checklist"
  | "all";

export interface SummaryData {
  title: string;
  summary: string;
  keyPoints: string[];
}

export interface ExplainData {
  topic: string;
  simpleExplanation: string;
  realWorldExample: string;
  keyIdea: string;
  importantPoints: string[];
}

export interface KeyPointItem {
  category: "Definition" | "Main Concept" | "Important Property" | "Example" | "Application" | "Crucial Note" | string;
  point: string;
  detail: string;
}

export interface KeyPointsData {
  title: string;
  points: KeyPointItem[];
}

export interface TermItem {
  term: string;
  definition: string;
  contextOrExample?: string;
}

export interface TermsData {
  terms: TermItem[];
}

export interface MCQQuestion {
  id: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: "A" | "B" | "C" | "D";
  explanation: string;
  userSelected?: "A" | "B" | "C" | "D";
}

export interface ShortQuestion {
  id: number;
  question: string;
  expectedAnswer: string;
  keyPointsToMention?: string[];
}

export interface QuestionsData {
  mcqs: MCQQuestion[];
  shortAnswers: ShortQuestion[];
}

export interface FlashcardItem {
  id: number;
  front: string;
  back: string;
  category?: string;
  mastered?: boolean;
}

export interface FlashcardsData {
  flashcards: FlashcardItem[];
}

export interface RevisionSheetData {
  topic: string;
  definitions: { term: string; definition: string }[];
  keyConcepts: string[];
  formulasOrRules: string[];
  examTips: string[];
  commonExamQuestions: string[];
}

export interface ChecklistItem {
  id: string;
  task: string;
  priority: "High" | "Medium" | "Low" | string;
  completed: boolean;
}

export interface ChecklistData {
  title: string;
  checklist: ChecklistItem[];
}

export interface StudyPacket {
  title?: string;
  summary?: SummaryData;
  explain?: ExplainData;
  keyPoints?: KeyPointsData;
  terms?: TermsData;
  questions?: QuestionsData;
  flashcards?: FlashcardsData;
  revisionSheet?: RevisionSheetData;
  checklist?: ChecklistData;
}

export interface SavedStudyNote {
  id: string;
  title: string;
  sourceName: string;
  createdAt: string;
  originalTextSnippet?: string;
  summary?: SummaryData;
  explain?: ExplainData;
  keyPoints?: KeyPointsData;
  importantTerms?: TermsData;
  questions?: QuestionsData;
  flashcards?: FlashcardsData;
  revisionSheet?: RevisionSheetData;
  checklist?: ChecklistData;
}
