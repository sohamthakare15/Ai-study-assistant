# AI STUDY ASSISTANT
> *"Learn. Understand. Revise. Practice."*

A professional, full-stack AI Study Assistant designed for college and engineering students. Turn textbook chapters, lecture notes, and PDFs into intuitive explanations, structured summaries, categorized key points, active-recall flashcards, practice quizzes, and 1-page rapid revision cheat sheets.

---

## 1. Project Overview

The **AI Study Assistant** is engineered as a robust Second-Year Computer Engineering project. It bridges the gap between passive reading and active learning through a structured 4-step workflow:
1. **Learn & Ingest:** Upload textbook PDFs (with automated text extraction) or paste study notes.
2. **Understand:** Deep-dive into topics with plain-English intuition, industrial analogies, and core principles.
3. **Revise:** Generate high-density 1-page cheat sheets, categorized takeaways, and glossaries.
4. **Practice:** Test retention with self-scoring MCQs, model short-answer questions, and interactive 3D flashcards.

---

## 2. Core Features

1. **Summarize (Short / Medium / Detailed):** Generates structured summaries with core takeaway bullet points.
2. **Explain Topic:** Explains concepts using:
   - Simple, zero-jargon explanation
   - Real-world example or practical analogy
   - The fundamental "Big Idea"
   - Key exam insights
3. **Key Points Breakdown:** Categorizes takeaways into *Definition*, *Main Concept*, *Important Property*, *Example*, and *Application*.
4. **Important Terms & Glossary:** Technical terms, acronyms, and clear student definitions with optional search filtering.
5. **Practice Quiz (MCQs):** Configurable difficulty (Easy / Medium / Hard) with 4 options, interactive click-to-test verification, score calculation, and detailed explanations.
6. **Short-Answer Questions:** University exam questions with toggleable model answers and expected key points.
7. **Active Recall Flashcards:** Interactive 3D flipping cards, Next/Previous navigation, card shuffling, and mastery tracking.
8. **1-Page Rapid Revision Sheet:** High-density cheat sheet featuring formulas, rules, exam traps, and typical university questions.
9. **Study Checklist:** Sequential study tasks with High/Medium/Low priority badges and progress tracking.
10. **Browser Local Storage:** Save, view, rename, and delete generated study packets without needing external databases.
11. **PDF & Text Export:** Export study materials into formatted multi-page printable PDFs using **jsPDF**, download clean `.txt` files, or open print preview.

---

## 3. Technology Stack

- **Frontend:**
  - React 19 + TypeScript
  - Tailwind CSS for modern responsive design
  - Lucide React for consistent icons
  - `jspdf` for high-quality, formatted printable PDF generation
- **Backend (Node.js / Express):**
  - Express.js running on port 3000
  - Vite dev middleware integration
  - `@google/genai` official SDK
  - `pdf-parse` for fast text extraction from uploaded PDFs
- **Backend (Python / Flask - Standalone Academic Solution):**
  - Flask + Flask-CORS
  - PyMuPDF (`fitz`) for PDF text parsing
  - `google-genai` official Python SDK
- **AI Model:**
  - Gemini API (Configurable: `gemini-3.8-flash`)
- **Storage:**
  - Browser Local Storage (Zero database overhead)

---

## 4. API Security Architecture (Mandatory Requirement)

> **CRITICAL SECURITY GUARANTEE:**
> **The Gemini API key is stored ONLY on the backend and is NEVER exposed to the frontend.**

### How Security is Maintained:
- **No Keys in Frontend:** The client code (HTML, React, Vite JavaScript) contains **zero** references to the Gemini API key.
- **Backend Proxy Architecture:**
  ```
  [ Browser / Client ]
           │
           │  (POST /api/ai/summarize, /api/ai/questions, etc.)
           ▼
  [ Express / Flask Backend ]  ◄── Reads GEMINI_API_KEY from environment
           │
           │  (Authenticated call with @google/genai SDK)
           ▼
  [ Google Gemini API ]
  ```
- **Local Storage Safety:** Local storage is used **only** for storing student study notes and checklists; no tokens or keys are ever written to browser storage.
- **Error Sanitization:** If an AI request fails, internal stack traces, API credentials, or backend details are never returned in the HTTP response. Only user-friendly messages like `"AI service is temporarily unavailable. Please try again."` are shown.

---

## 5. Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- (Optional for Python backend) Python 3.10+ and pip

### Step 1: Clone and Install Dependencies
```bash
# Clone the repository
git clone <repository-url>
cd ai-study-assistant

# Install Node dependencies
npm install
```

---

## 6. Environment Configuration

### How to Add Your Gemini API Key:
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and replace the placeholder with your actual Gemini API key:
   ```env
   GEMINI_API_KEY="AIzaSyYourActualApiKeyHere"
   GEMINI_MODEL="gemini-3.8-flash"
   PORT=3000
   ```
3. Verify `.gitignore` includes `.env` so secrets are never pushed to GitHub:
   ```gitignore
   .env
   .env.local
   *.env
   ```

---

## 7. How to Run the Application

### Running the Full-Stack Node.js / Express Web App (Recommended)
```bash
# Starts both the backend API and the Vite frontend on port 3000:
npm run dev
```
Open your browser at: `http://localhost:3000`

### Building for Production
```bash
npm run build
npm start
```

---

## 8. Optional: Running the Python / Flask Backend

If required for a lab submission or college viva:
```bash
# Install Python dependencies
pip install -r requirements.txt

# Run the Flask app on port 5000
python python_backend/app.py
```

---

## 9. Common Errors & Troubleshooting

| Error | Cause | Resolution |
| :--- | :--- | :--- |
| `Gemini API key is not configured.` | `.env` has the placeholder `YOUR_GEMINI_API_KEY_HERE` or is missing. | Add a valid Gemini API key to `.env` and restart the server. |
| `No readable text was found in this PDF.` | The PDF contains scanned images without an OCR text layer. | Upload a digital, text-based PDF or paste the text directly into the input box. |
| `The PDF file is too large (maximum size is 20MB).` | Uploaded document exceeds 20MB. | Compress the PDF or upload the relevant chapter. |
| `AI service is temporarily unavailable.` | Temporary network glitch or Gemini rate limit. | Wait a few seconds and click Retry. |

---

## 10. Future Scope

- Support for multi-lingual study notes and translations.
- Voice-based study queries using Gemini Live API.
- Spaced-repetition Leitner flashcard review schedule.
- Collaborative study rooms and peer quiz sharing.
