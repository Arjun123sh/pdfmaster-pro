import { PDFDocument } from "pdf-lib";

export interface SplitOptions {
  mode: "range" | "extract" | "every";
  ranges?: string; // e.g., "1-3,5,7-10"
  pages?: number[]; // specific pages to extract
  everyN?: number; // split every N pages
}

export async function splitPDF(
  pdfBytes: ArrayBuffer,
  options: SplitOptions
): Promise<Uint8Array[]> {
  const sourcePdf = await PDFDocument.load(pdfBytes);
  const totalPages = sourcePdf.getPageCount();
  const results: Uint8Array[] = [];

  if (options.mode === "range" && options.ranges) {
    const pageGroups = parseRanges(options.ranges, totalPages);
    
    for (const pages of pageGroups) {
      const newPdf = await PDFDocument.create();
      const copiedPages = await newPdf.copyPages(
        sourcePdf,
        pages.map((p) => p - 1)
      );
      copiedPages.forEach((page) => newPdf.addPage(page));
      results.push(await newPdf.save());
    }
  } else if (options.mode === "extract" && options.pages) {
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(
      sourcePdf,
      options.pages.map((p) => p - 1)
    );
    copiedPages.forEach((page) => newPdf.addPage(page));
    results.push(await newPdf.save());
  } else if (options.mode === "every" && options.everyN) {
    for (let i = 0; i < totalPages; i += options.everyN) {
      const newPdf = await PDFDocument.create();
      const endIndex = Math.min(i + options.everyN, totalPages);
      const pageIndices = Array.from(
        { length: endIndex - i },
        (_, idx) => i + idx
      );
      const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
      copiedPages.forEach((page) => newPdf.addPage(page));
      results.push(await newPdf.save());
    }
  }

  return results;
}

function parseRanges(rangeString: string, maxPages: number): number[][] {
  const groups: number[][] = [];
  const parts = rangeString.split(",").map((s) => s.trim());

  for (const part of parts) {
    const pages: number[] = [];
    if (part.includes("-")) {
      const [start, end] = part.split("-").map(Number);
      for (let i = start; i <= Math.min(end, maxPages); i++) {
        if (i >= 1) pages.push(i);
      }
    } else {
      const page = Number(part);
      if (page >= 1 && page <= maxPages) {
        pages.push(page);
      }
    }
    if (pages.length > 0) {
      groups.push(pages);
    }
  }

  return groups;
}

export async function extractPages(
  pdfBytes: ArrayBuffer,
  pages: number[]
): Promise<Uint8Array> {
  const results = await splitPDF(pdfBytes, { mode: "extract", pages });
  return results[0];
}
