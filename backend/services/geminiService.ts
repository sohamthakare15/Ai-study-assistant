import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { resolveGeminiApiKey } from "./keyVault.js";

dotenv.config({ override: true });

function getGeminiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_KEY_NOT_CONFIGURED");
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

/**
 * Clean and parse JSON safely from Gemini output.
 */
function parseSafeJson<T>(rawText: string, fallback: T): T {
  if (!rawText) return fallback;
  let cleaned = rawText.trim();
  // Strip markdown code fences if present
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/\s*```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/i, "").replace(/\s*```$/, "");
  }
  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch (err) {
    // Attempt extracting first JSON object or array substring
    const match = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch {
        // Fall back
      }
    }
    return fallback;
  }
}

/**
 * Execute Gemini generateContent with automatic retry and model fallback
 * to handle temporary 503 high-demand spikes gracefully.
 */
async function generateContentWithFallback(
  prompt: string,
  config: {
    systemInstruction?: string;
    responseMimeType?: string;
    responseSchema?: any;
  }
) {
  const ai = getGeminiClient();
  const configuredModel = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const candidateModels = [
    configuredModel,
    "gemini-2.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-3.8-flash",
  ];
  const uniqueModels = Array.from(new Set(candidateModels.filter(Boolean)));

  let lastError: any = null;
  for (const model of uniqueModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config,
      });
      return response;
    } catch (err: any) {
      lastError = err;
      const msg = err?.message || "";
      const status = err?.status;
      if (
        status === 503 ||
        status === 429 ||
        status === 404 ||
        msg.includes("503") ||
        msg.includes("429") ||
        msg.includes("high demand") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.includes("quota")
      ) {
        console.warn(`⚠️ Model ${model} unavailable (${status || "transient"}). Falling back to next model...`);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

// ----------------------------------------------------
// FEATURE 1: SUMMARIZE (Short, Medium, Detailed)
// ----------------------------------------------------
export interface SummaryResult {
  title: string;
  summary: string;
  keyPoints: string[];
}

export async function generateSummary(
  text: string,
  length: "short" | "medium" | "detailed" = "medium"
): Promise<SummaryResult> {
  const lengthInstructions = {
    short: "Keep the summary brief and high-level (1-2 clear paragraphs, 3-4 key points).",
    medium: "Provide a balanced, thorough summary (2-3 solid paragraphs, 4-6 key points).",
    detailed: "Provide an in-depth, comprehensive summary covering nuances and concepts (3-5 structured paragraphs, 6-8 key points).",
  }[length];

  const systemInstruction = `You are an expert academic study assistant for college engineering and science students.
TASK: Generate a concise, highly readable summary of the provided study material.
CONSTRAINTS:
- Use only the provided material; do not hallucinate unsupported information.
- Use simple, student-friendly language while maintaining technical rigor.
- Length guideline: ${lengthInstructions}
- Return the response strictly as valid JSON matching the schema.`;

  const prompt = `Study Material:\n\"\"\"\n${text}\n\"\"\"\n\nGenerate the summary based strictly on the material above.`;

  const response = await generateContentWithFallback(prompt, {
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: "A clear, descriptive title for the study material.",
        },
        summary: {
          type: Type.STRING,
          description: "The conceptual summary text written for students.",
        },
        keyPoints: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "List of key takeaway bullet points.",
        },
      },
      required: ["title", "summary", "keyPoints"],
    },
  });

  const parsed = parseSafeJson<SummaryResult>(response.text || "", {
    title: "Study Summary",
    summary: response.text || "Unable to parse structured summary.",
    keyPoints: [],
  });

  return parsed;
}

// ----------------------------------------------------
// FEATURE 2: EXPLAIN TOPIC
// ----------------------------------------------------
export interface ExplainResult {
  topic: string;
  simpleExplanation: string;
  realWorldExample: string;
  keyIdea: string;
  importantPoints: string[];
}

export async function explainTopic(
  text: string,
  specificTopic?: string
): Promise<ExplainResult> {
  const systemInstruction = `You are a friendly, brilliant academic tutor specializing in making complex engineering and academic topics intuitive.
TASK: Explain the subject matter so any student can grasp the intuition, mechanics, and relevance.
STRUCTURE:
- Simple Explanation: intuitive breakdown with zero jargon intimidation.
- Real-World Example: relatable analogical or industrial application.
- Key Idea: the fundamental core premise in 1-2 punchy sentences.
- Important Points: practical aspects to remember for exams.
CONSTRAINTS:
- Base explanation strictly on the provided study material.
- If specific topic is provided, focus primarily on that within the context.`;

  const prompt = `Study Material:\n\"\"\"\n${text}\n\"\"\"\n\n${
    specificTopic ? `Specific Topic to Explain: "${specificTopic}"` : "Explain the central topic."
  }`;

  const response = await generateContentWithFallback(prompt, {
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        topic: { type: Type.STRING, description: "Name of the topic being explained." },
        simpleExplanation: {
          type: Type.STRING,
          description: "Intuitive explanation in clear language.",
        },
        realWorldExample: {
          type: Type.STRING,
          description: "Practical real-world analogy or application.",
        },
        keyIdea: {
          type: Type.STRING,
          description: "The core principle summarized.",
        },
        importantPoints: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "List of crucial points to remember.",
        },
      },
      required: ["topic", "simpleExplanation", "realWorldExample", "keyIdea", "importantPoints"],
    },
  });

  return parseSafeJson<ExplainResult>(response.text || "", {
    topic: specificTopic || "Topic Explanation",
    simpleExplanation: response.text || "Explanation generated.",
    realWorldExample: "",
    keyIdea: "",
    importantPoints: [],
  });
}

// ----------------------------------------------------
// FEATURE 3: KEY POINTS
// ----------------------------------------------------
export interface KeyPointItem {
  category: "Definition" | "Main Concept" | "Important Property" | "Example" | "Application" | "Crucial Note";
  point: string;
  detail: string;
}

export interface KeyPointsResult {
  title: string;
  points: KeyPointItem[];
}

export async function extractKeyPoints(text: string): Promise<KeyPointsResult> {
  const systemInstruction = `You are an AI study assistant for college students.
TASK: Extract the most important points from the material.
Categorize each key point under:
- Definition
- Main Concept
- Important Property
- Example
- Application
- Crucial Note
CONSTRAINTS:
- Do not invent information not supported by the text.
- Be concise, direct, and high-yield for exams.`;

  const prompt = `Study Material:\n\"\"\"\n${text}\n\"\"\"\n\nExtract the key points from this material.`;

  const response = await generateContentWithFallback(prompt, {
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        points: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description: "One of Definition, Main Concept, Important Property, Example, Application, Crucial Note",
              },
              point: { type: Type.STRING, description: "Short statement of the point." },
              detail: { type: Type.STRING, description: "Brief explanation or significance." },
            },
            required: ["category", "point", "detail"],
          },
        },
      },
      required: ["title", "points"],
    },
  });

  return parseSafeJson<KeyPointsResult>(response.text || "", {
    title: "Key Takeaways",
    points: [],
  });
}

// ----------------------------------------------------
// FEATURE 4: IMPORTANT TERMS & DEFINITIONS
// ----------------------------------------------------
export interface TermItem {
  term: string;
  definition: string;
  contextOrExample?: string;
}

export interface TermsResult {
  terms: TermItem[];
}

export async function extractTerms(text: string): Promise<TermsResult> {
  const systemInstruction = `You are an AI study assistant.
TASK: Extract all key technical terms, acronyms, and core vocabulary with simple, accurate definitions.
CONSTRAINTS:
- Define terms simply and cleanly for college learners.
- Include a short practical context or example if helpful.
- Strictly derive from the provided material.`;

  const prompt = `Study Material:\n\"\"\"\n${text}\n\"\"\"\n\nExtract the critical terms and definitions.`;

  const response = await generateContentWithFallback(prompt, {
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        terms: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              term: { type: Type.STRING, description: "The term or acronym." },
              definition: { type: Type.STRING, description: "Simple, accurate definition." },
              contextOrExample: { type: Type.STRING, description: "Optional brief context or example." },
            },
            required: ["term", "definition"],
          },
        },
      },
      required: ["terms"],
    },
  });

  return parseSafeJson<TermsResult>(response.text || "", {
    terms: [],
  });
}

// ----------------------------------------------------
// FEATURE 5 & 6: QUESTIONS (MCQ Quiz & Short Answer)
// ----------------------------------------------------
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
}

export interface ShortQuestion {
  id: number;
  question: string;
  expectedAnswer: string;
  keyPointsToMention: string[];
}

export interface QuestionsResult {
  mcqs: MCQQuestion[];
  shortAnswers: ShortQuestion[];
}

export async function generateQuestions(
  text: string,
  difficulty: "Easy" | "Medium" | "Hard" = "Medium",
  count: number = 5
): Promise<QuestionsResult> {
  const systemInstruction = `You are a university exam creator.
TASK: Generate ${count} Multiple Choice Questions (MCQs) and ${count} Short Answer questions from the provided material.
DIFFICULTY: ${difficulty}
CONSTRAINTS:
- Questions must be 100% answerable from the supplied study material.
- For MCQs, provide 4 options (A, B, C, D), specify the correct answer letter, and provide a clear explanation.
- For Short Answer, provide the question, expected model answer, and 2-3 key points the student must mention.`;

  const prompt = `Study Material:\n\"\"\"\n${text}\n\"\"\"\n\nGenerate ${count} ${difficulty} MCQs and ${count} short answer questions.`;

  const response = await generateContentWithFallback(prompt, {
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        mcqs: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              question: { type: Type.STRING },
              options: {
                type: Type.OBJECT,
                properties: {
                  A: { type: Type.STRING },
                  B: { type: Type.STRING },
                  C: { type: Type.STRING },
                  D: { type: Type.STRING },
                },
                required: ["A", "B", "C", "D"],
              },
              correctAnswer: { type: Type.STRING, description: "A, B, C, or D" },
              explanation: { type: Type.STRING },
            },
            required: ["id", "question", "options", "correctAnswer", "explanation"],
          },
        },
        shortAnswers: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              question: { type: Type.STRING },
              expectedAnswer: { type: Type.STRING },
              keyPointsToMention: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["id", "question", "expectedAnswer"],
          },
        },
      },
      required: ["mcqs", "shortAnswers"],
    },
  });

  return parseSafeJson<QuestionsResult>(response.text || "", {
    mcqs: [],
    shortAnswers: [],
  });
}

// ----------------------------------------------------
// FEATURE 7: FLASHCARDS
// ----------------------------------------------------
export interface FlashcardItem {
  id: number;
  front: string;
  back: string;
  category?: string;
}

export interface FlashcardsResult {
  flashcards: FlashcardItem[];
}

export async function generateFlashcards(
  text: string,
  count: number = 8
): Promise<FlashcardsResult> {
  const systemInstruction = `You are an active-recall study coach.
TASK: Generate ${count} high-yield flashcards from the study material for quick memorization and revision.
FRONT: A crisp question, concept prompt, or term (e.g. "What is DBMS?", "Why is Normalization needed?").
BACK: A clear, concise, accurate answer explaining the concept.
CONSTRAINTS:
- Keep answers concise enough for quick card review.
- Focus on high-frequency exam concepts.`;

  const prompt = `Study Material:\n\"\"\"\n${text}\n\"\"\"\n\nGenerate active recall flashcards.`;

  const response = await generateContentWithFallback(prompt, {
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        flashcards: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              front: { type: Type.STRING, description: "Question or prompt" },
              back: { type: Type.STRING, description: "Concise answer" },
              category: { type: Type.STRING, description: "Optional topic category" },
            },
            required: ["id", "front", "back"],
          },
        },
      },
      required: ["flashcards"],
    },
  });

  return parseSafeJson<FlashcardsResult>(response.text || "", {
    flashcards: [],
  });
}

// ----------------------------------------------------
// FEATURE 8: QUICK REVISION SHEET
// ----------------------------------------------------
export interface RevisionSheetResult {
  topic: string;
  definitions: { term: string; definition: string }[];
  keyConcepts: string[];
  formulasOrRules: string[];
  examTips: string[];
  commonExamQuestions: string[];
}

export async function generateRevisionSheet(text: string): Promise<RevisionSheetResult> {
  const systemInstruction = `You are a top-performing engineering student crafting a 1-page rapid revision cheat sheet before an exam.
STRUCTURE:
- Topic Title
- Definitions (quick list of essential terms)
- Key Concepts (bulleted breakdown of core theories/mechanisms)
- Formulas or Rules (syntaxes, formulas, laws, or protocols if present in text; if none, list core algorithmic rules)
- Exam Tips (common traps, caveats, key memory aids)
- Common Exam Questions (typical university questions asked on this topic)`;

  const prompt = `Study Material:\n\"\"\"\n${text}\n\"\"\"\n\nCreate a compact, high-density revision sheet.`;

  const response = await generateContentWithFallback(prompt, {
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        topic: { type: Type.STRING },
        definitions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              term: { type: Type.STRING },
              definition: { type: Type.STRING },
            },
            required: ["term", "definition"],
          },
        },
        keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
        formulasOrRules: { type: Type.ARRAY, items: { type: Type.STRING } },
        examTips: { type: Type.ARRAY, items: { type: Type.STRING } },
        commonExamQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "topic",
        "definitions",
        "keyConcepts",
        "formulasOrRules",
        "examTips",
        "commonExamQuestions",
      ],
    },
  });

  return parseSafeJson<RevisionSheetResult>(response.text || "", {
    topic: "Revision Sheet",
    definitions: [],
    keyConcepts: [],
    formulasOrRules: [],
    examTips: [],
    commonExamQuestions: [],
  });
}

// ----------------------------------------------------
// FEATURE 9: STUDY CHECKLIST
// ----------------------------------------------------
export interface ChecklistItem {
  id: string;
  task: string;
  priority: "High" | "Medium" | "Low";
  completed: boolean;
}

export interface ChecklistResult {
  title: string;
  checklist: ChecklistItem[];
}

export async function generateChecklist(text: string): Promise<ChecklistResult> {
  const systemInstruction = `You are a study planner.
TASK: Break down the provided study material into an actionable study checklist.
Each task must be a concrete learning action, such as:
- "Understand DBMS definition"
- "Learn 3-tier database architecture"
- "Study primary vs foreign keys"
- "Practice normalization exercises"
Assign priorities: High, Medium, Low based on core importance.`;

  const prompt = `Study Material:\n\"\"\"\n${text}\n\"\"\"\n\nGenerate the study checklist.`;

  const response = await generateContentWithFallback(prompt, {
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        checklist: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              task: { type: Type.STRING },
              priority: { type: Type.STRING, description: "High, Medium, or Low" },
              completed: { type: Type.BOOLEAN },
            },
            required: ["id", "task", "priority", "completed"],
          },
        },
      },
      required: ["title", "checklist"],
    },
  });

  return parseSafeJson<ChecklistResult>(response.text || "", {
    title: "Study Plan Checklist",
    checklist: [],
  });
}
