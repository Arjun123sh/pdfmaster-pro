import { PDFDocument } from "pdf-lib";

export type CompressionLevel = "low" | "medium" | "high";

const COMPRESSION_SETTINGS = {
  low: { imageQuality: 0.9, useObjectStreams: true },
  medium: { imageQuality: 0.7, useObjectStreams: true },
  high: { imageQuality: 0.5, useObjectStreams: true },
};

export async function compressPDF(
  pdfBytes: ArrayBuffer,
  level: CompressionLevel = "medium"
): Promise<Uint8Array> {
  const settings = COMPRESSION_SETTINGS[level];
  const sourcePdf = await PDFDocument.load(pdfBytes, {
    ignoreEncryption: true,
  });

  // Create a new document and copy all pages
  const compressedPdf = await PDFDocument.create();
  const pages = await compressedPdf.copyPages(
    sourcePdf,
    sourcePdf.getPageIndices()
  );
  pages.forEach((page) => compressedPdf.addPage(page));

  // Remove unused objects and use object streams for better compression
  const compressedBytes = await compressedPdf.save({
    useObjectStreams: settings.useObjectStreams,
    addDefaultPage: false,
  });

  return compressedBytes;
}

export function getCompressionEstimate(
  originalSize: number,
  level: CompressionLevel
): number {
  const reductions = {
    low: 0.85,
    medium: 0.65,
    high: 0.45,
  };
  return Math.round(originalSize * reductions[level]);
}
