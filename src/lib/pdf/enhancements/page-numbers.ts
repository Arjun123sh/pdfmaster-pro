import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export type PageNumberPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type PageNumberFormat = "1" | "1/n" | "Page 1" | "Page 1 of n";

export interface PageNumberOptions {
  position: PageNumberPosition;
  format: PageNumberFormat;
  startFrom: number;
  fontSize: number;
  margin: number;
  color?: { r: number; g: number; b: number };
}

export async function addPageNumbers(
  pdfBytes: ArrayBuffer,
  options: PageNumberOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const color = options.color
    ? rgb(options.color.r / 255, options.color.g / 255, options.color.b / 255)
    : rgb(0, 0, 0);

  pages.forEach((page, index) => {
    const { width, height } = page.getSize();
    const pageNumber = index + options.startFrom;
    
    let text: string;
    switch (options.format) {
      case "1":
        text = `${pageNumber}`;
        break;
      case "1/n":
        text = `${pageNumber}/${totalPages + options.startFrom - 1}`;
        break;
      case "Page 1":
        text = `Page ${pageNumber}`;
        break;
      case "Page 1 of n":
        text = `Page ${pageNumber} of ${totalPages + options.startFrom - 1}`;
        break;
      default:
        text = `${pageNumber}`;
    }

    const textWidth = font.widthOfTextAtSize(text, options.fontSize);
    const textHeight = font.heightAtSize(options.fontSize);

    let x: number;
    let y: number;

    // Calculate X position
    if (options.position.includes("left")) {
      x = options.margin;
    } else if (options.position.includes("right")) {
      x = width - textWidth - options.margin;
    } else {
      x = (width - textWidth) / 2;
    }

    // Calculate Y position
    if (options.position.includes("top")) {
      y = height - options.margin - textHeight;
    } else {
      y = options.margin;
    }

    page.drawText(text, {
      x,
      y,
      size: options.fontSize,
      font,
      color,
    });
  });

  return pdfDoc.save();
}
