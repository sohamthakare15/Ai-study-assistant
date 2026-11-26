"""
Gemini AI Service for Python/Flask backend.
Uses google-genai SDK to interact securely with Gemini models.
The API key is kept strictly on the backend.
"""
import os
import json
import re
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

def get_gemini_client():
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key or api_key in ["YOUR_GEMINI_API_KEY_HERE", "MY_GEMINI_API_KEY"]:
        raise ValueError("GEMINI_KEY_NOT_CONFIGURED: Add GEMINI_API_KEY to your .env file.")
    
    return genai.Client(api_key=api_key)

def get_model_name():
    return os.environ.get("GEMINI_MODEL", "gemini-3.8-flash")

def clean_json(raw_text: str):
    if not raw_text:
        return {}
    cleaned = raw_text.strip()
    if cleaned.startswith("```json"):
        cleaned = re.sub(r"^```json\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    elif cleaned.startswith("```"):
        cleaned = re.sub(r"^```\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    cleaned = cleaned.strip()
    try:
        return json.loads(cleaned)
    except Exception:
        match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", cleaned)
        if match:
            return json.loads(match.group(1))
        raise

def generate_summary(text: str, length: str = "medium"):
    client = get_gemini_client()
    model = get_model_name()
    
    instructions = {
        "short": "Keep it 1-2 paragraphs and 3-4 key points.",
        "medium": "Keep it 2-3 paragraphs and 4-6 key points.",
        "detailed": "Comprehensive 3-5 paragraphs and 6-8 key points."
    }.get(length, "2-3 paragraphs and 4-6 key points.")
    
    prompt = f"""You are an expert academic study assistant.
Generate a concise, student-friendly summary strictly from the provided material.
Length: {instructions}

Format response as JSON:
{{
  "title": "Title of Material",
  "summary": "Summary text",
  "keyPoints": ["Point 1", "Point 2"]
}}

Study Material:
{text}"""

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return clean_json(response.text)

def explain_topic(text: str, topic: str = None):
    client = get_gemini_client()
    model = get_model_name()
    
    prompt = f"""You are a college engineering tutor.
Explain the topic using:
1. Simple Explanation
2. Real-World Example
3. Key Idea
4. Important Points to Remember for Exams

Focus: {topic if topic else 'Central concept'}

Format response as JSON:
{{
  "topic": "Name of topic",
  "simpleExplanation": "...",
  "realWorldExample": "...",
  "keyIdea": "...",
  "importantPoints": ["..."]
}}

Study Material:
{text}"""

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return clean_json(response.text)

def extract_key_points(text: str):
    client = get_gemini_client()
    model = get_model_name()
    
    prompt = f"""Extract core key points categorized as Definition, Main Concept, Important Property, Example, Application, or Crucial Note.

Format response as JSON:
{{
  "title": "Key Points",
  "points": [
    {{"category": "Definition", "point": "...", "detail": "..."}}
  ]
}}

Study Material:
{text}"""

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return clean_json(response.text)

def extract_terms(text: str):
    client = get_gemini_client()
    model = get_model_name()
    
    prompt = f"""Extract key technical terms and clear student definitions.

Format response as JSON:
{{
  "terms": [
    {{"term": "DBMS", "definition": "...", "contextOrExample": "..."}}
  ]
}}

Study Material:
{text}"""

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return clean_json(response.text)

def generate_questions(text: str, difficulty: str = "Medium", count: int = 5):
    client = get_gemini_client()
    model = get_model_name()
    
    prompt = f"""Generate {count} MCQs (with 4 options A-D, correct answer, explanation) and {count} Short Answer questions with model answers.
Difficulty: {difficulty}

Format response as JSON:
{{
  "mcqs": [
    {{
      "id": 1,
      "question": "...",
      "options": {{"A": "...", "B": "...", "C": "...", "D": "..."}},
      "correctAnswer": "A",
      "explanation": "..."
    }}
  ],
  "shortAnswers": [
    {{
      "id": 1,
      "question": "...",
      "expectedAnswer": "...",
      "keyPointsToMention": ["..."]
    }}
  ]
}}

Study Material:
{text}"""

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return clean_json(response.text)

def generate_flashcards(text: str, count: int = 8):
    client = get_gemini_client()
    model = get_model_name()
    
    prompt = f"""Generate {count} active-recall flashcards for college exam revision.

Format response as JSON:
{{
  "flashcards": [
    {{"id": 1, "front": "What is ...?", "back": "...", "category": "Core Concept"}}
  ]
}}

Study Material:
{text}"""

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return clean_json(response.text)

def generate_revision_sheet(text: str):
    client = get_gemini_client()
    model = get_model_name()
    
    prompt = f"""Generate a high-density 1-page quick revision sheet.

Format response as JSON:
{{
  "topic": "...",
  "definitions": [{{"term": "...", "definition": "..."}}],
  "keyConcepts": ["..."],
  "formulasOrRules": ["..."],
  "examTips": ["..."],
  "commonExamQuestions": ["..."]
}}

Study Material:
{text}"""

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return clean_json(response.text)

def generate_checklist(text: str):
    client = get_gemini_client()
    model = get_model_name()
    
    prompt = f"""Generate a sequential study checklist with priorities (High, Medium, Low).

Format response as JSON:
{{
  "title": "Study Plan Checklist",
  "checklist": [
    {{"id": "c1", "task": "...", "priority": "High", "completed": false}}
  ]
}}

Study Material:
{text}"""

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json")
    )
    return clean_json(response.text)
