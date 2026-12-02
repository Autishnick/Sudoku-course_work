import fs from "node:fs";
import PDFDocument from "pdfkit";
import { formatDuration } from "./reportGenerator.js";

function findUnicodeFont() {
  const candidates = [
    // Linux / Docker (fonts-dejavu-core)
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    // Windows
    "C:/Windows/Fonts/arial.ttf",
    "C:/Windows/Fonts/calibri.ttf",
    "C:/Windows/Fonts/segoeui.ttf",
  ];

  for (const fontPath of candidates) {
    if (fs.existsSync(fontPath)) {
      return fontPath;
    }
  }
  return null;
}

function formatStartMinute(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "N/A";
  }
  return date.toISOString().slice(0, 16).replace("T", " ");
}

function drawRow(doc, y, columns, rowHeight, isHeader = false) {
  let x = 50;
  for (const col of columns) {
    doc.rect(x, y, col.width, rowHeight).stroke();
    doc.text(col.text, x + 4, y + 7, {
      width: col.width - 8,
      height: rowHeight - 10,
      align: isHeader ? "center" : col.align || "left",
      ellipsis: true,
      lineBreak: false,
    });
    x += col.width;
  }
}

function addFooter(doc, pageNumber, fontName) {
  const bottom = doc.page.height - 40;
  doc
    .font(fontName)
    .fontSize(8)
    .text(`Page ${pageNumber}`, 50, bottom, {
      width: doc.page.width - 100,
      align: "center",
    });
}

/**
 * Generates a PDF report buffer for completed Sudoku games.
 */
export function createPdfReport(gameList) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const unicodeFontPath = findUnicodeFont();
    const regularFont = unicodeFontPath ? "UnicodeSans" : "Helvetica";
    const headerFont = unicodeFontPath ? "UnicodeSans" : "Helvetica-Bold";

    if (unicodeFontPath) {
      doc.registerFont("UnicodeSans", unicodeFontPath);
    }

    let pageNumber = 1;
    const rowHeight = 26;
    const colWidths = { id: 45, name: 210, start: 145, duration: 95 };

    const drawHeaderAndTableHead = () => {
      doc
        .font(headerFont)
        .fontSize(15)
        .text("Sudoku Game Report", 50, 45, {
          width: doc.page.width - 100,
          align: "center",
        });

      const tableTop = 85;
      doc.font(headerFont).fontSize(10);
      drawRow(
        doc,
        tableTop,
        [
          { text: "ID", width: colWidths.id },
          { text: "Name", width: colWidths.name },
          { text: "Start Time (UTC)", width: colWidths.start },
          { text: "Duration", width: colWidths.duration },
        ],
        rowHeight,
        true
      );
      return tableTop + rowHeight;
    };

    let currentY = drawHeaderAndTableHead();
    doc.font(regularFont).fontSize(9);

    for (const game of gameList) {
      if (currentY + rowHeight > doc.page.height - 65) {
        addFooter(doc, pageNumber, regularFont);
        doc.addPage();
        pageNumber += 1;
        currentY = drawHeaderAndTableHead();
        doc.font(regularFont).fontSize(9);
      }

      const gameId = String(game.id ?? "");
      let gameName = game.name ? String(game.name) : "(Unnamed)";
      if (!unicodeFontPath) {
        gameName = gameName.replace(/[^\x20-\x7E]/g, "?");
      }

      const startStr = formatStartMinute(game.start_time);
      const duration = formatDuration(game.start_time, game.end_time);

      drawRow(
        doc,
        currentY,
        [
          { text: gameId, width: colWidths.id, align: "center" },
          { text: gameName, width: colWidths.name, align: "left" },
          { text: startStr, width: colWidths.start, align: "center" },
          { text: duration, width: colWidths.duration, align: "center" },
        ],
        rowHeight,
        false
      );

      currentY += rowHeight;
    }

    addFooter(doc, pageNumber, regularFont);
    doc.end();
  });
}

