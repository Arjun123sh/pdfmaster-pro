import { PDFDocument, degrees } from "pdf-lib";

export type RotationAngle = 90 | 180 | 270;

export async function rotatePDF(
  pdfBytes: ArrayBuffer,
  angle: RotationAngle,
  pageIndices?: number[] // If undefined, rotate all pages
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();
  const targetPages = pageIndices || pages.map((_, i) => i);

  for (const idx of targetPages) {
    if (idx >= 0 && idx < pages.length) {
      const page = pages[idx];
      const currentRotation = page.getRotation().angle;
      page.setRotation(degrees((currentRotation + angle) % 360));
    }
  }

  return pdfDoc.save();
}

export async function rotateAllPages(
  pdfBytes: ArrayBuffer,
  angle: RotationAngle
): Promise<Uint8Array> {
  return rotatePDF(pdfBytes, angle);
}

export async function rotateSpecificPages(
  pdfBytes: ArrayBuffer,
  angle: RotationAngle,
  pages: number[] // 1-indexed page numbers
): Promise<Uint8Array> {
  const pageIndices = pages.map((p) => p - 1);
  return rotatePDF(pdfBytes, angle, pageIndices);
}
