import { jsPDF } from "jspdf";
import { StudyPacket, SavedStudyNote } from "../types/study";

export function formatStudyPacketAsText(packet: StudyPacket | SavedStudyNote): string {
  const parts: string[] = [];

  const title = packet.title || "Study Material";
  parts.push("==================================================");
  parts.push(`AI STUDY ASSISTANT - ${title.toUpperCase()}`);
  parts.push("Learn. Understand. Revise. Practice.");
  parts.push("==================================================\n");

  if ("createdAt" in packet && packet.createdAt) {
    parts.push(`Date Generated: ${new Date(packet.createdAt).toLocaleString()}\n`);
  }

  // 1. Summary
  if (packet.summary) {
    parts.push("--------------------------------------------------");
    parts.push("1. SUMMARY & OVERVIEW");
    parts.push("--------------------------------------------------");
    parts.push(`Topic: ${packet.summary.title}\n`);
    parts.push(`${packet.summary.summary}\n`);
    if (packet.summary.keyPoints && packet.summary.keyPoints.length > 0) {
      parts.push("Core Takeaways:");
      packet.summary.keyPoints.forEach((pt, i) => {
        parts.push(`  ${i + 1}. ${pt}`);
      });
      parts.push("");
    }
  }

  // 2. Explanation
  if (packet.explain) {
    parts.push("--------------------------------------------------");
    parts.push("2. TOPIC EXPLANATION & INTUITION");
    parts.push("--------------------------------------------------");
    parts.push(`Concept: ${packet.explain.topic}\n`);
    parts.push(`Simple Explanation:\n${packet.explain.simpleExplanation}\n`);
    if (packet.explain.realWorldExample) {
      parts.push(`Real-World Example:\n${packet.explain.realWorldExample}\n`);
    }
    if (packet.explain.keyIdea) {
      parts.push(`Key Idea:\n${packet.explain.keyIdea}\n`);
    }
    if (packet.explain.importantPoints && packet.explain.importantPoints.length > 0) {
      parts.push("Crucial Exam Insights:");
      packet.explain.importantPoints.forEach((pt, i) => {
        parts.push(`  • ${pt}`);
      });
      parts.push("");
    }
  }

  // 3. Key Points
  if (packet.keyPoints && packet.keyPoints.points.length > 0) {
    parts.push("--------------------------------------------------");
    parts.push("3. KEY POINTS BREAKDOWN");
    parts.push("--------------------------------------------------");
    packet.keyPoints.points.forEach((kp, i) => {
      parts.push(`[${kp.category.toUpperCase()}] ${i + 1}. ${kp.point}`);
      parts.push(`   -> ${kp.detail}`);
    });
    parts.push("");
  }

  // 4. Important Terms
  const termsData =
    "terms" in packet && packet.terms
      ? packet.terms
      : "importantTerms" in packet && packet.importantTerms
      ? packet.importantTerms
      : undefined;

  if (termsData && termsData.terms && termsData.terms.length > 0) {
    parts.push("--------------------------------------------------");
    parts.push("4. IMPORTANT TERMS & DEFINITIONS");
    parts.push("--------------------------------------------------");
    termsData.terms.forEach((t: { term: string; definition: string; contextOrExample?: string }) => {
      parts.push(`• ${t.term}`);
      parts.push(`  Definition: ${t.definition}`);
      if (t.contextOrExample) {
        parts.push(`  Example/Context: ${t.contextOrExample}`);
      }
    });
    parts.push("");
  }

  // 5. Practice Questions
  if (packet.questions) {
    if (packet.questions.mcqs && packet.questions.mcqs.length > 0) {
      parts.push("--------------------------------------------------");
      parts.push("5. MULTIPLE CHOICE QUESTIONS (MCQs)");
      parts.push("--------------------------------------------------");
      packet.questions.mcqs.forEach((mcq, idx) => {
        parts.push(`Q${idx + 1}: ${mcq.question}`);
        parts.push(`   A) ${mcq.options.A}`);
        parts.push(`   B) ${mcq.options.B}`);
        parts.push(`   C) ${mcq.options.C}`);
        parts.push(`   D) ${mcq.options.D}`);
        parts.push(`   -> Correct Answer: [${mcq.correctAnswer}]`);
        parts.push(`   -> Explanation: ${mcq.explanation}\n`);
      });
    }

    if (packet.questions.shortAnswers && packet.questions.shortAnswers.length > 0) {
      parts.push("--------------------------------------------------");
      parts.push("6. SHORT ANSWER QUESTIONS");
      parts.push("--------------------------------------------------");
      packet.questions.shortAnswers.forEach((sq, idx) => {
        parts.push(`Q${idx + 1}: ${sq.question}`);
        parts.push(`   Expected Answer: ${sq.expectedAnswer}`);
        if (sq.keyPointsToMention && sq.keyPointsToMention.length > 0) {
          parts.push(`   Key Concepts: ${sq.keyPointsToMention.join(", ")}`);
        }
        parts.push("");
      });
    }
  }

  // 7. Flashcards
  if (packet.flashcards && packet.flashcards.flashcards.length > 0) {
    parts.push("--------------------------------------------------");
    parts.push("7. ACTIVE RECALL FLASHCARDS");
    parts.push("--------------------------------------------------");
    packet.flashcards.flashcards.forEach((card, idx) => {
      parts.push(`CARD #${idx + 1}`);
      parts.push(`[FRONT]: ${card.front}`);
      parts.push(`[BACK] : ${card.back}\n`);
    });
  }

  // 8. Revision Sheet
  if (packet.revisionSheet) {
    const rev = packet.revisionSheet;
    parts.push("--------------------------------------------------");
    parts.push("8. RAPID REVISION SHEET");
    parts.push("--------------------------------------------------");
    parts.push(`Topic: ${rev.topic}\n`);
    if (rev.definitions.length > 0) {
      parts.push("Core Definitions:");
      rev.definitions.forEach((d) => parts.push(`  • ${d.term}: ${d.definition}`));
      parts.push("");
    }
    if (rev.keyConcepts.length > 0) {
      parts.push("Fundamental Concepts:");
      rev.keyConcepts.forEach((c) => parts.push(`  • ${c}`));
      parts.push("");
    }
    if (rev.formulasOrRules.length > 0) {
      parts.push("Formulas & Rules:");
      rev.formulasOrRules.forEach((f) => parts.push(`  • ${f}`));
      parts.push("");
    }
    if (rev.examTips.length > 0) {
      parts.push("Exam Tips & Traps:");
      rev.examTips.forEach((tip) => parts.push(`  ! ${tip}`));
      parts.push("");
    }
    if (rev.commonExamQuestions.length > 0) {
      parts.push("Common University Exam Questions:");
      rev.commonExamQuestions.forEach((q, i) => parts.push(`  ${i + 1}. ${q}`));
      parts.push("");
    }
  }

  // 9. Checklist
  if (packet.checklist && packet.checklist.checklist.length > 0) {
    parts.push("--------------------------------------------------");
    parts.push("9. STUDY PLAN CHECKLIST");
    parts.push("--------------------------------------------------");
    packet.checklist.checklist.forEach((item) => {
      const status = item.completed ? "[X]" : "[ ]";
      parts.push(`${status} [Priority: ${item.priority}] ${item.task}`);
    });
    parts.push("");
  }

  parts.push("==================================================");
  parts.push("Generated by AI Study Assistant");
  parts.push("==================================================");

  return parts.join("\n");
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.endsWith(".txt") ? filename : `${filename}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error("Clipboard copy failed:", err);
    return false;
  }
}

export function printStudyContent(title: string, htmlContent: string): void {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.print();
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - AI Study Assistant</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #1f2937;
            padding: 2rem;
            max-width: 800px;
            margin: 0 auto;
          }
          h1 { color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 0.5rem; }
          h2 { color: #1d4ed8; margin-top: 1.5rem; }
          h3 { color: #374151; }
          .card { border: 1px solid #e5e7eb; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; }
          .badge { display: inline-block; background: #e0e7ff; color: #3730a3; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold; }
          ul { padding-left: 1.25rem; }
          li { margin-bottom: 0.35rem; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 1.5rem; padding: 0.75rem; background: #f3f4f6; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
          <span>AI Study Assistant Printable View</span>
          <button onclick="window.print()" style="padding: 6px 16px; background: #2563eb; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">Print / Save as PDF</button>
        </div>
        <h1>${title}</h1>
        ${htmlContent}
      </body>
    </html>
  `);
  printWindow.document.close();
}

/**
 * Generates and downloads a clean, highly readable, printable PDF of the study packet using jsPDF.
 */
export function exportStudyPacketAsPdf(
  packet: StudyPacket | SavedStudyNote,
  customFilename?: string
): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginLeft = 15;
  const marginRight = 15;
  const contentWidth = pageWidth - marginLeft - marginRight; // 180mm
  const marginTop = 18;
  const marginBottom = 18;

  let y = marginTop;

  // Helper: check page break
  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
      return true;
    }
    return false;
  };

  // Helper: Section title
  const addSectionHeader = (title: string, subtitle?: string) => {
    checkPageBreak(16);
    y += 4;
    doc.setFillColor(241, 245, 249); // slate-100
    doc.roundedRect(marginLeft, y, contentWidth, 8, 1.5, 1.5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 64, 175); // blue-800
    doc.text(title.toUpperCase(), marginLeft + 3, y + 5.5);
    y += 11;

    if (subtitle) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(subtitle, marginLeft + 2, y);
      y += 4.5;
    }
  };

  // Document Title Header
  doc.setFillColor(30, 58, 138); // blue-900
  doc.rect(0, 0, pageWidth, 24, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("AI STUDY ASSISTANT", marginLeft, 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(191, 219, 254); // blue-200
  doc.text("Learn. Understand. Revise. Practice.", marginLeft, 16);

  const dateStr =
    "createdAt" in packet && packet.createdAt
      ? new Date(packet.createdAt).toLocaleDateString()
      : new Date().toLocaleDateString();

  doc.setFontSize(8);
  doc.setTextColor(224, 231, 255);
  doc.text(`Generated: ${dateStr}`, pageWidth - marginRight, 14, { align: "right" });

  y = 30;

  // Study Topic Title
  const docTitle = packet.title || "Study Material";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42); // slate-900
  const titleLines = doc.splitTextToSize(docTitle, contentWidth);
  doc.text(titleLines, marginLeft, y);
  y += titleLines.length * 6.5 + 2;

  // Divider
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.4);
  doc.line(marginLeft, y, pageWidth - marginRight, y);
  y += 4;

  // 1. SUMMARY
  if (packet.summary) {
    addSectionHeader("1. Summary & Overview", packet.summary.title);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const summaryLines = doc.splitTextToSize(packet.summary.summary, contentWidth);

    summaryLines.forEach((line: string) => {
      checkPageBreak(5);
      doc.text(line, marginLeft + 1, y);
      y += 4.5;
    });
    y += 2;

    if (packet.summary.keyPoints && packet.summary.keyPoints.length > 0) {
      checkPageBreak(8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text("Core Takeaways:", marginLeft + 1, y);
      y += 4.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      packet.summary.keyPoints.forEach((pt, i) => {
        const ptLines = doc.splitTextToSize(`${i + 1}. ${pt}`, contentWidth - 4);
        checkPageBreak(ptLines.length * 4.5 + 2);
        doc.text(ptLines, marginLeft + 4, y);
        y += ptLines.length * 4.5 + 1;
      });
      y += 2;
    }
  }

  // 2. EXPLANATION
  if (packet.explain) {
    addSectionHeader("2. Topic Explanation & Intuition", packet.explain.topic);

    // Simple Explanation
    checkPageBreak(12);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(109, 40, 217); // purple-700
    doc.text("Intuitive Breakdown:", marginLeft + 1, y);
    y += 4.5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const expLines = doc.splitTextToSize(packet.explain.simpleExplanation, contentWidth);
    expLines.forEach((line: string) => {
      checkPageBreak(4.5);
      doc.text(line, marginLeft + 1, y);
      y += 4.5;
    });
    y += 2;

    // Real world example box
    if (packet.explain.realWorldExample) {
      const exLines = doc.splitTextToSize(packet.explain.realWorldExample, contentWidth - 8);
      const boxHeight = exLines.length * 4.5 + 8;
      checkPageBreak(boxHeight + 4);

      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(251, 191, 36); // amber-400
      doc.setLineWidth(0.3);
      doc.roundedRect(marginLeft, y, contentWidth, boxHeight, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(146, 64, 14); // amber-800
      doc.text("Real-World Analogy / Application:", marginLeft + 4, y + 4.5);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(120, 53, 15);
      doc.text(exLines, marginLeft + 4, y + 9);
      y += boxHeight + 4;
    }

    // Key Idea
    if (packet.explain.keyIdea) {
      const ideaLines = doc.splitTextToSize(`Core Premise: ${packet.explain.keyIdea}`, contentWidth - 8);
      const boxHeight = ideaLines.length * 4.5 + 6;
      checkPageBreak(boxHeight + 4);

      doc.setFillColor(241, 245, 249); // slate-100
      doc.setDrawColor(148, 163, 184); // slate-400
      doc.setLineWidth(0.3);
      doc.roundedRect(marginLeft, y, contentWidth, boxHeight, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(ideaLines, marginLeft + 4, y + 5);
      y += boxHeight + 4;
    }

    // Important Points
    if (packet.explain.importantPoints && packet.explain.importantPoints.length > 0) {
      checkPageBreak(8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text("Crucial Exam Insights:", marginLeft + 1, y);
      y += 4.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      packet.explain.importantPoints.forEach((pt) => {
        const ptLines = doc.splitTextToSize(`• ${pt}`, contentWidth - 4);
        checkPageBreak(ptLines.length * 4.2 + 2);
        doc.text(ptLines, marginLeft + 3, y);
        y += ptLines.length * 4.2 + 1;
      });
      y += 2;
    }
  }

  // 3. KEY POINTS
  if (packet.keyPoints && packet.keyPoints.points.length > 0) {
    addSectionHeader("3. Categorized Key Points", packet.keyPoints.title);

    packet.keyPoints.points.forEach((item, idx) => {
      const headerStr = `${idx + 1}. [${item.category}] ${item.point}`;
      const headLines = doc.splitTextToSize(headerStr, contentWidth);
      const detailLines = doc.splitTextToSize(`   ${item.detail}`, contentWidth - 6);
      const totalH = (headLines.length + detailLines.length) * 4.2 + 3;

      checkPageBreak(totalH);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(4, 120, 87); // emerald-700
      doc.text(headLines, marginLeft + 1, y);
      y += headLines.length * 4.2;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(detailLines, marginLeft + 4, y);
      y += detailLines.length * 4.2 + 2.5;
    });
    y += 2;
  }

  // 4. IMPORTANT TERMS
  const termsData =
    "terms" in packet && packet.terms
      ? packet.terms
      : "importantTerms" in packet && packet.importantTerms
      ? packet.importantTerms
      : undefined;

  if (termsData && termsData.terms && termsData.terms.length > 0) {
    addSectionHeader("4. Important Terms & Glossary");

    termsData.terms.forEach((t) => {
      const termTitle = t.term;
      const defLines = doc.splitTextToSize(t.definition, contentWidth - 8);
      const exLines = t.contextOrExample
        ? doc.splitTextToSize(`Example: ${t.contextOrExample}`, contentWidth - 8)
        : [];
      const itemHeight = 5 + defLines.length * 4 + (exLines.length ? exLines.length * 4 : 0) + 4;

      checkPageBreak(itemHeight);

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(marginLeft, y, contentWidth, itemHeight - 2, 1, 1, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(180, 83, 9); // amber-700
      doc.text(termTitle, marginLeft + 3, y + 4.5);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(defLines, marginLeft + 3, y + 8.5);

      if (exLines.length) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(exLines, marginLeft + 3, y + 8.5 + defLines.length * 4);
      }

      y += itemHeight + 1.5;
    });
  }

  // 5. PRACTICE QUESTIONS (MCQs & Short Answer)
  if (packet.questions) {
    if (packet.questions.mcqs && packet.questions.mcqs.length > 0) {
      addSectionHeader("5. Practice Multiple Choice Questions");

      packet.questions.mcqs.forEach((mcq, idx) => {
        const qLines = doc.splitTextToSize(`Q${idx + 1}: ${mcq.question}`, contentWidth - 4);
        const expLines = doc.splitTextToSize(`Explanation: ${mcq.explanation}`, contentWidth - 8);
        const mcqHeight = qLines.length * 4.5 + 4 * 4 + expLines.length * 3.8 + 12;

        checkPageBreak(mcqHeight);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(qLines, marginLeft + 1, y);
        y += qLines.length * 4.5 + 1;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        (["A", "B", "C", "D"] as const).forEach((opt) => {
          const optLine = `${opt}) ${mcq.options[opt]}`;
          const isCorrect = mcq.correctAnswer === opt;
          if (isCorrect) {
            doc.setFont("helvetica", "bold");
            doc.setTextColor(4, 120, 87); // emerald-700
            doc.text(`[CORRECT] ${optLine}`, marginLeft + 5, y);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(51, 65, 85);
          } else {
            doc.text(optLine, marginLeft + 5, y);
          }
          y += 4;
        });

        // Explanation callout
        doc.setFillColor(240, 253, 244); // emerald-50
        doc.setDrawColor(187, 247, 208); // emerald-200
        const boxH = expLines.length * 3.8 + 4;
        doc.roundedRect(marginLeft + 4, y, contentWidth - 8, boxH, 1, 1, "FD");

        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(22, 101, 52); // emerald-800
        doc.text(expLines, marginLeft + 6, y + 3.5);
        y += boxH + 4;
      });
    }

    if (packet.questions.shortAnswers && packet.questions.shortAnswers.length > 0) {
      addSectionHeader("6. Short Answer Model Exam Questions");

      packet.questions.shortAnswers.forEach((sq, idx) => {
        const qLines = doc.splitTextToSize(`Q${idx + 1}: ${sq.question}`, contentWidth - 4);
        const ansLines = doc.splitTextToSize(`Model Answer: ${sq.expectedAnswer}`, contentWidth - 8);
        const kpLines =
          sq.keyPointsToMention && sq.keyPointsToMention.length > 0
            ? doc.splitTextToSize(
                `Key Concepts Expected: ${sq.keyPointsToMention.join(", ")}`,
                contentWidth - 8
              )
            : [];
        const itemH = qLines.length * 4.5 + ansLines.length * 4 + (kpLines.length ? kpLines.length * 4 : 0) + 8;

        checkPageBreak(itemH);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(67, 56, 202); // indigo-700
        doc.text(qLines, marginLeft + 1, y);
        y += qLines.length * 4.5 + 1;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        doc.text(ansLines, marginLeft + 4, y);
        y += ansLines.length * 4 + 1.5;

        if (kpLines.length) {
          doc.setFont("helvetica", "italic");
          doc.setFontSize(8);
          doc.setTextColor(99, 102, 241);
          doc.text(kpLines, marginLeft + 4, y);
          y += kpLines.length * 4 + 2;
        }
        y += 2;
      });
    }
  }

  // 7. FLASHCARDS
  if (packet.flashcards && packet.flashcards.flashcards.length > 0) {
    addSectionHeader("7. Active Recall Flashcards");

    packet.flashcards.flashcards.forEach((card, idx) => {
      const qLines = doc.splitTextToSize(`Card #${idx + 1} Prompt: ${card.front}`, contentWidth - 8);
      const aLines = doc.splitTextToSize(`Answer: ${card.back}`, contentWidth - 8);
      const cardHeight = qLines.length * 4.5 + aLines.length * 4.2 + 8;

      checkPageBreak(cardHeight);

      doc.setFillColor(240, 249, 255); // cyan-50
      doc.setDrawColor(186, 230, 253); // cyan-200
      doc.setLineWidth(0.3);
      doc.roundedRect(marginLeft, y, contentWidth, cardHeight - 2, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(3, 105, 161); // cyan-700
      doc.text(qLines, marginLeft + 4, y + 4.5);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(aLines, marginLeft + 4, y + 4.5 + qLines.length * 4.5 + 1);

      y += cardHeight + 2;
    });
  }

  // 8. REVISION SHEET
  if (packet.revisionSheet) {
    const rev = packet.revisionSheet;
    addSectionHeader("8. Rapid Revision Cheat Sheet", rev.topic);

    if (rev.definitions && rev.definitions.length > 0) {
      checkPageBreak(8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text("Core Definitions:", marginLeft + 1, y);
      y += 4.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      rev.definitions.forEach((d) => {
        const dLines = doc.splitTextToSize(`• ${d.term}: ${d.definition}`, contentWidth - 4);
        checkPageBreak(dLines.length * 4.2 + 2);
        doc.text(dLines, marginLeft + 3, y);
        y += dLines.length * 4.2 + 1;
      });
      y += 2;
    }

    if (rev.keyConcepts && rev.keyConcepts.length > 0) {
      checkPageBreak(8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text("Key Concepts:", marginLeft + 1, y);
      y += 4.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      rev.keyConcepts.forEach((kc) => {
        const kcLines = doc.splitTextToSize(`• ${kc}`, contentWidth - 4);
        checkPageBreak(kcLines.length * 4.2 + 2);
        doc.text(kcLines, marginLeft + 3, y);
        y += kcLines.length * 4.2 + 1;
      });
      y += 2;
    }

    if (rev.formulasOrRules && rev.formulasOrRules.length > 0) {
      checkPageBreak(8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(180, 83, 9);
      doc.text("Formulas & Rules:", marginLeft + 1, y);
      y += 4.5;

      doc.setFont("courier", "normal");
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      rev.formulasOrRules.forEach((rule) => {
        const rLines = doc.splitTextToSize(`> ${rule}`, contentWidth - 4);
        checkPageBreak(rLines.length * 4 + 2);
        doc.text(rLines, marginLeft + 3, y);
        y += rLines.length * 4 + 1;
      });
      doc.setFont("helvetica", "normal");
      y += 2;
    }

    if (rev.examTips && rev.examTips.length > 0) {
      checkPageBreak(8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(190, 24, 93);
      doc.text("Exam Tips & Traps:", marginLeft + 1, y);
      y += 4.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      rev.examTips.forEach((tip) => {
        const tLines = doc.splitTextToSize(`! ${tip}`, contentWidth - 4);
        checkPageBreak(tLines.length * 4.2 + 2);
        doc.text(tLines, marginLeft + 3, y);
        y += tLines.length * 4.2 + 1;
      });
      y += 2;
    }

    if (rev.commonExamQuestions && rev.commonExamQuestions.length > 0) {
      checkPageBreak(8);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(30, 64, 175);
      doc.text("Common University Exam Questions:", marginLeft + 1, y);
      y += 4.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      rev.commonExamQuestions.forEach((q, i) => {
        const qLines = doc.splitTextToSize(`${i + 1}. ${q}`, contentWidth - 4);
        checkPageBreak(qLines.length * 4.2 + 2);
        doc.text(qLines, marginLeft + 3, y);
        y += qLines.length * 4.2 + 1;
      });
      y += 2;
    }
  }

  // 9. CHECKLIST
  if (packet.checklist && packet.checklist.checklist.length > 0) {
    addSectionHeader("9. Actionable Study Plan Checklist");

    packet.checklist.checklist.forEach((item) => {
      const mark = item.completed ? "[X]" : "[  ]";
      const lineStr = `${mark} [${item.priority}] ${item.task}`;
      const cLines = doc.splitTextToSize(lineStr, contentWidth - 4);

      checkPageBreak(cLines.length * 4.5 + 2);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(item.completed ? 156 : 30, item.completed ? 163 : 41, item.completed ? 175 : 59);
      doc.text(cLines, marginLeft + 3, y);
      y += cLines.length * 4.5 + 1.5;
    });
  }

  // Second pass: Add footer with page numbering to every page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(marginLeft, pageHeight - 12, pageWidth - marginRight, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text("AI Study Assistant • Learn. Understand. Revise. Practice.", marginLeft, pageHeight - 7.5);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginRight, pageHeight - 7.5, { align: "right" });
  }

  // Download PDF file
  const safeFilename = (customFilename || docTitle || "study-notes")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  doc.save(`${safeFilename}-study-sheet.pdf`);
}

