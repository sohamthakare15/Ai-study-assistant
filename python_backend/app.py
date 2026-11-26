"""
Flask Backend for AI Study Assistant.
Provides endpoints matching the specification:
- POST /api/extract-pdf
- POST /api/ai/summarize
- POST /api/ai/explain
- POST /api/ai/key-points
- POST /api/ai/terms
- POST /api/ai/questions
- POST /api/ai/flashcards
- POST /api/ai/revision
- POST /api/ai/checklist
- GET /api/status

Gemini API key is read from os.environ and never exposed to clients.
"""
import os
import base64
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from services.gemini_service import (
    generate_summary,
    explain_topic,
    extract_key_points,
    extract_terms,
    generate_questions,
    generate_flashcards,
    generate_revision_sheet,
    generate_checklist,
)
from services.pdf_service import extract_text_from_pdf_bytes

load_dotenv()

app = Flask(__name__)
CORS(app)

def validate_text():
    data = request.get_json(silent=True) or {}
    text = data.get("text") or data.get("material", "")
    if not text or not isinstance(text, str) or len(text.strip()) < 20:
        return None
    return text.strip()

def safe_error_response(e):
    msg = str(e)
    if "GEMINI_KEY_NOT_CONFIGURED" in msg or "API_KEY_INVALID" in msg or "API key not valid" in msg:
        return jsonify({
            "success": False,
            "error": "Gemini API key is not configured or invalid. Add a valid GEMINI_API_KEY to the .env file."
        }), 401
    return jsonify({
        "success": False,
        "error": "AI service is temporarily unavailable. Please try again in a few moments."
    }), 500

@app.route("/api/status", methods=["GET"])
def get_status():
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    is_configured = bool(key and key not in ["YOUR_GEMINI_API_KEY_HERE", "MY_GEMINI_API_KEY"])
    return jsonify({
        "success": True,
        "service": "AI Study Assistant Flask Backend",
        "isConfigured": is_configured,
        "model": os.environ.get("GEMINI_MODEL", "gemini-3.8-flash")
    })

@app.route("/api/extract-pdf", methods=["POST"])
def handle_extract_pdf():
    data = request.get_json(silent=True) or {}
    pdf_base64 = data.get("pdfBase64", "")
    filename = data.get("filename", "document.pdf")
    
    if not pdf_base64:
        return jsonify({"success": False, "error": "No PDF data provided."}), 400
        
    try:
        clean_b64 = pdf_base64.split(",")[-1]
        pdf_bytes = base64.b64decode(clean_b64)
        result = extract_text_from_pdf_bytes(pdf_bytes)
        result["filename"] = filename
        result["success"] = True
        return jsonify(result)
    except Exception as e:
        msg = str(e)
        if "NO_READABLE_TEXT" in msg:
            return jsonify({
                "success": False,
                "error": "No readable text was found in this PDF. Please upload a text-based PDF or paste the content manually."
            }), 422
        return jsonify({
            "success": False,
            "error": "Unable to process PDF. Please paste content manually."
        }), 500

@app.route("/api/ai/summarize", methods=["POST"])
def api_summarize():
    text = validate_text()
    if not text:
        return jsonify({"success": False, "error": "Valid study text is required."}), 400
    length = (request.json or {}).get("length", "medium")
    try:
        data = generate_summary(text, length)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return safe_error_response(e)

@app.route("/api/ai/explain", methods=["POST"])
def api_explain():
    text = validate_text()
    if not text:
        return jsonify({"success": False, "error": "Valid study text is required."}), 400
    topic = (request.json or {}).get("topic")
    try:
        data = explain_topic(text, topic)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return safe_error_response(e)

@app.route("/api/ai/key-points", methods=["POST"])
def api_key_points():
    text = validate_text()
    if not text:
        return jsonify({"success": False, "error": "Valid study text is required."}), 400
    try:
        data = extract_key_points(text)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return safe_error_response(e)

@app.route("/api/ai/terms", methods=["POST"])
def api_terms():
    text = validate_text()
    if not text:
        return jsonify({"success": False, "error": "Valid study text is required."}), 400
    try:
        data = extract_terms(text)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return safe_error_response(e)

@app.route("/api/ai/questions", methods=["POST"])
def api_questions():
    text = validate_text()
    if not text:
        return jsonify({"success": False, "error": "Valid study text is required."}), 400
    difficulty = (request.json or {}).get("difficulty", "Medium")
    count = int((request.json or {}).get("count", 5))
    try:
        data = generate_questions(text, difficulty, count)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return safe_error_response(e)

@app.route("/api/ai/flashcards", methods=["POST"])
def api_flashcards():
    text = validate_text()
    if not text:
        return jsonify({"success": False, "error": "Valid study text is required."}), 400
    count = int((request.json or {}).get("count", 8))
    try:
        data = generate_flashcards(text, count)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return safe_error_response(e)

@app.route("/api/ai/revision", methods=["POST"])
def api_revision():
    text = validate_text()
    if not text:
        return jsonify({"success": False, "error": "Valid study text is required."}), 400
    try:
        data = generate_revision_sheet(text)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return safe_error_response(e)

@app.route("/api/ai/checklist", methods=["POST"])
def api_checklist():
    text = validate_text()
    if not text:
        return jsonify({"success": False, "error": "Valid study text is required."}), 400
    try:
        data = generate_checklist(text)
        return jsonify({"success": True, "data": data})
    except Exception as e:
        return safe_error_response(e)

if __name__ == "__main__":
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key or key in ["YOUR_GEMINI_API_KEY_HERE", "MY_GEMINI_API_KEY"]:
        print("\n========================================================")
        print("⚠️  [DEVELOPER NOTICE] Gemini API key is not configured.")
        print("👉 Add GEMINI_API_KEY to your .env file.")
        print("========================================================\n")
    else:
        print("✅ Gemini API key configured.")
    app.run(host="0.0.0.0", port=5000, debug=True)
