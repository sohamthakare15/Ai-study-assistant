"""
PDF extraction service using PyMuPDF (fitz) for Python/Flask backend.
Validates file size, non-empty text, and extraction integrity.
"""
import io
import fitz  # PyMuPDF

def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> dict:
    if not pdf_bytes:
        raise ValueError("EMPTY_FILE: Uploaded PDF is empty.")
    
    if len(pdf_bytes) > 20 * 1024 * 1024:
        raise ValueError("FILE_TOO_LARGE: Uploaded PDF exceeds the 20MB limit.")
        
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        extracted_text_chunks = []
        
        for page_index in range(len(doc)):
            page = doc[page_index]
            text = page.get_text("text")
            if text:
                extracted_text_chunks.append(text)
                
        doc.close()
        
        full_text = "\n\n".join(extracted_text_chunks).strip()
        
        if not full_text or len(full_text) < 10:
            raise ValueError(
                "NO_READABLE_TEXT: No readable text was found in this PDF. "
                "Please upload a text-based PDF or paste the content manually."
            )
            
        words = full_text.split()
        
        return {
            "text": full_text,
            "numPages": len(doc),
            "wordCount": len(words),
            "characterCount": len(full_text)
        }
    except Exception as e:
        msg = str(e)
        if "NO_READABLE_TEXT" in msg or "FILE_TOO_LARGE" in msg or "EMPTY_FILE" in msg:
            raise
        raise RuntimeError(f"PDF_EXTRACTION_FAILED: {msg}")
