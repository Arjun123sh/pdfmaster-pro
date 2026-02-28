import { PDFDocument } from "pdf-lib";

export async function mergePDFs(pdfFiles: ArrayBuffer[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();

  for (const pdfBytes of pdfFiles) {
    const pdf = await PDFDocument.load(pdfBytes);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  return mergedPdf.save();
}

export async function mergePDFsFromFiles(files: File[]): Promise<Uint8Array> {
  const pdfBuffers = await Promise.all(
    files.map((file) => file.arrayBuffer())
  );
  return mergePDFs(pdfBuffers);
}
