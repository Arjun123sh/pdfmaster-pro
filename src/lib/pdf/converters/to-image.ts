// PDF to Image conversion using pdfjs-dist

import { initPdfWorker } from "../pdf-worker";

export interface ToImageOptions {
  format: "jpg" | "png";
  quality: number; // 0.1 to 1.0
  scale: number; // 1.0 = 72 DPI, 2.0 = 144 DPI, etc.
  pages?: number[]; // Specific pages to convert, undefined = all pages
}

export async function pdfToImages(
  pdfBytes: ArrayBuffer,
  options: ToImageOptions
): Promise<Blob[]> {
  const { getDocument } = await initPdfWorker();

  const pdf = await getDocument({ data: pdfBytes }).promise;
  const numPages = pdf.numPages;
  const pagesToConvert = options.pages || Array.from({ length: numPages }, (_, i) => i + 1);

  const images: Blob[] = [];

  for (const pageNum of pagesToConvert) {
    if (pageNum < 1 || pageNum > numPages) continue;

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: options.scale });

    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvas,
      viewport,
    }).promise;

    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob(
        (b) => resolve(b!),
        options.format === "jpg" ? "image/jpeg" : "image/png",
        options.quality
      );
    });

    images.push(blob);
  }

  return images;
}

export async function getPDFPageCount(pdfBytes: ArrayBuffer): Promise<number> {
  const { getDocument } = await initPdfWorker();
  const pdf = await getDocument({ data: pdfBytes }).promise;
  return pdf.numPages;
}
