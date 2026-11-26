import { Router, Request, Response } from "express";
import { extractTextFromPdfBuffer } from "../services/pdfService.js";

export const pdfRouter = Router();

pdfRouter.post("/extract-pdf", async (req: Request, res: Response): Promise<void> => {
  try {
    const { pdfBase64, filename } = req.body;

    if (!pdfBase64 || typeof pdfBase64 !== "string") {
      res.status(400).json({
        success: false,
        error: "Missing PDF content. Please provide a base64 encoded PDF.",
      });
      return;
    }

    // Strip data URI scheme prefix if included (e.g. data:application/pdf;base64,...)
    const cleanBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/, "");
    const buffer = Buffer.from(cleanBase64, "base64");

    const result = await extractTextFromPdfBuffer(buffer);

    res.json({
      success: true,
      filename: filename || "uploaded-document.pdf",
      text: result.text,
      numPages: result.numPages,
      wordCount: result.wordCount,
      characterCount: result.characterCount,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "PDF extraction failed.";
    // Friendly student error messages
    if (message.includes("NO_READABLE_TEXT")) {
      res.status(422).json({
        success: false,
        error:
          "No readable text was found in this PDF. Please upload a text-based PDF or paste the content manually.",
      });
      return;
    }

    if (message.includes("FILE_TOO_LARGE")) {
      res.status(413).json({
        success: false,
        error: "The PDF file is too large (maximum size is 20MB).",
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: "Unable to process the PDF document. Please try a different PDF or paste your study text.",
    });
  }
});
