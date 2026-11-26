import { PDFParse } from "pdf-parse";

export interface PdfExtractionResult {
  text: string;
  numPages: number;
  wordCount: number;
  characterCount: number;
}

/**
 * Extracts text from a PDF Buffer using pdf-parse.
 * Validates file size, non-empty text, and extraction integrity.
 */
export async function extractTextFromPdfBuffer(
  buffer: Buffer
): Promise<PdfExtractionResult> {
  if (!buffer || buffer.length === 0) {
    throw new Error("EMPTY_FILE: Uploaded PDF file is empty (0 bytes).");
  }

  // Check 20MB limit
  const maxSizeBytes = 20 * 1024 * 1024;
  if (buffer.length > maxSizeBytes) {
    throw new Error("FILE_TOO_LARGE: Uploaded PDF exceeds the 20MB limit.");
  }

  let parser: PDFParse | null = null;
  try {
    parser = new PDFParse({ data: buffer });
    const textResult = await parser.getText();
    const rawText = textResult.text || "";

    // Clean up excessive whitespace while preserving paragraph breaks
    const cleanedText = rawText
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (!cleanedText || cleanedText.length < 10) {
      throw new Error(
        "NO_READABLE_TEXT: No readable text was found in this PDF. Please upload a text-based PDF or paste the content manually."
      );
    }

    const words = cleanedText.split(/\s+/).filter(Boolean);

    return {
      text: cleanedText,
      numPages: textResult.total || textResult.pages.length || 1,
      wordCount: words.length,
      characterCount: cleanedText.length,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (
      message.includes("NO_READABLE_TEXT") ||
      message.includes("FILE_TOO_LARGE") ||
      message.includes("EMPTY_FILE")
    ) {
      throw err;
    }
    throw new Error(
      `PDF_EXTRACTION_FAILED: Failed to parse PDF document. ${message}`
    );
  } finally {
    if (parser) {
      try {
        await parser.destroy();
      } catch {
        // ignore destroy error
      }
    }
  }
}

