import { PDFDocument } from "pdf-lib";

export interface ReorderPage {
  originalIndex: number;
  newIndex: number;
}

export async function organizePDF(
  pdfBytes: ArrayBuffer,
  newOrder: number[] // Array of 1-indexed page numbers in new order
): Promise<Uint8Array> {
  const sourcePdf = await PDFDocument.load(pdfBytes);
  const newPdf = await PDFDocument.create();

  // Convert 1-indexed to 0-indexed
  const pageIndices = newOrder.map((p) => p - 1);

  const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
  copiedPages.forEach((page) => newPdf.addPage(page));

  return newPdf.save();
}

export async function deletePages(
  pdfBytes: ArrayBuffer,
  pagesToDelete: number[] // 1-indexed page numbers to delete
): Promise<Uint8Array> {
  const sourcePdf = await PDFDocument.load(pdfBytes);
  const totalPages = sourcePdf.getPageCount();
  
  // Get pages to keep (all pages except the ones to delete)
  const pagesToKeep = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((page) => !pagesToDelete.includes(page));

  return organizePDF(pdfBytes, pagesToKeep);
}

export async function duplicatePages(
  pdfBytes: ArrayBuffer,
  pagesToDuplicate: number[] // 1-indexed page numbers to duplicate
): Promise<Uint8Array> {
  const sourcePdf = await PDFDocument.load(pdfBytes);
  const newPdf = await PDFDocument.create();
  const totalPages = sourcePdf.getPageCount();

  for (let i = 0; i < totalPages; i++) {
    const [copiedPage] = await newPdf.copyPages(sourcePdf, [i]);
    newPdf.addPage(copiedPage);
    
    // If this page should be duplicated, add it again
    if (pagesToDuplicate.includes(i + 1)) {
      const [duplicatePage] = await newPdf.copyPages(sourcePdf, [i]);
      newPdf.addPage(duplicatePage);
    }
  }

  return newPdf.save();
}
