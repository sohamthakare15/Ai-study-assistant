# Project Structure: AI Study Assistant

```
ai-study-assistant/
│
├── backend/                        # Node.js + TypeScript Full-Stack Server
│   ├── routes/
│   │   ├── aiRoutes.ts             # POST /api/ai/* endpoints (summarize, explain, quiz, etc.)
│   │   └── pdfRoutes.ts            # POST /api/extract-pdf (PDF text extraction)
│   └── services/
│       ├── geminiService.ts        # @google/genai SDK integration, prompts, schema validation
│       └── pdfService.ts           # PDFParse text extraction, word/page counting, limits
│
├── python_backend/                 # Python / Flask Academic Standalone Backend (Viva/Submission)
│   ├── app.py                      # Flask app with matching REST endpoints
│   └── services/
│       ├── gemini_service.py       # google-genai Python SDK integration
│       └── pdf_service.py          # PyMuPDF (fitz) text extraction & validation
│
├── src/                            # Frontend Application (React 19 + TypeScript + Tailwind CSS)
│   ├── components/
│   │   ├── Header.tsx              # Navigation bar, brand logo, backend status indicator
│   │   ├── HeroDashboard.tsx       # Home dashboard, quick-action CTAs, feature cards
│   │   ├── StudyWorkspace.tsx      # Input area (PDF/text), feature bar, interactive results
│   │   ├── SavedNotesView.tsx      # "My Study Material" Local Storage manager
│   │   └── AboutView.tsx           # Architecture explanation & security diagram
│   ├── data/
│   │   └── sampleMaterials.ts      # Pre-loaded engineering notes (DBMS, OS, Computer Networks)
│   ├── services/
│   │   ├── apiService.ts           # Client API calls (communicates strictly with /api/*)
│   │   └── storageService.ts       # Browser Local Storage CRUD operations
│   ├── types/
│   │   └── study.ts                # TypeScript interfaces for all study entities
│   ├── utils/
│   │   └── downloadUtils.ts        # .TXT export, clipboard copy, print-friendly styling
│   ├── App.tsx                     # Top-level state and routing
│   ├── index.css                   # Global Tailwind CSS imports
│   └── main.tsx                    # React DOM entry point
│
├── .env                            # Local environment variables (GIT IGNORED)
├── .env.example                    # Template with placeholder: GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
├── .gitignore                      # Protects secrets, node_modules, Python venv, caches
├── index.html                      # HTML entry point with synchronized metadata & title
├── metadata.json                   # Applet metadata with MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API
├── package.json                    # Node dependencies and scripts
├── requirements.txt                # Python dependencies (flask, pymupdf, google-genai)
├── server.ts                       # Full-stack server entry point (Express + Vite middleware)
├── tsconfig.json                   # TypeScript configuration
├── vite.config.ts                  # Vite build tool configuration
└── README.md                       # Comprehensive documentation
```
