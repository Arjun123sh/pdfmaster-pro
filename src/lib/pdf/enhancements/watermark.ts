import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";

export type WatermarkPosition =
  | "center"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "diagonal";

export interface TextWatermarkOptions {
  text: string;
  position: WatermarkPosition;
  fontSize: number;
  opacity: number;
  rotation: number;
  color: { r: number; g: number; b: number };
}

export async function addTextWatermark(
  pdfBytes: ArrayBuffer,
  options: TextWatermarkOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const color = rgb(
    options.color.r / 255,
    options.color.g / 255,
    options.color.b / 255
  );

  pages.forEach((page) => {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize);
    const textHeight = font.heightAtSize(options.fontSize);

    let x: number;
    let y: number;
    let rotation = options.rotation;

    switch (options.position) {
      case "top-left":
        x = 50;
        y = height - 50 - textHeight;
        break;
      case "top-right":
        x = width - textWidth - 50;
        y = height - 50 - textHeight;
        break;
      case "bottom-left":
        x = 50;
        y = 50;
        break;
      case "bottom-right":
        x = width - textWidth - 50;
        y = 50;
        break;
      case "diagonal":
        x = (width - textWidth) / 2;
        y = height / 2;
        rotation = -45;
        break;
      case "center":
      default:
        x = (width - textWidth) / 2;
        y = (height - textHeight) / 2;
        break;
    }

    page.drawText(options.text, {
      x,
      y,
      size: options.fontSize,
      font,
      color,
      opacity: options.opacity,
      rotate: degrees(rotation),
    });
  });

  return pdfDoc.save();
}

export async function addDiagonalWatermark(
  pdfBytes: ArrayBuffer,
  text: string,
  opacity: number = 0.3
): Promise<Uint8Array> {
  return addTextWatermark(pdfBytes, {
    text,
    position: "diagonal",
    fontSize: 60,
    opacity,
    rotation: -45,
    color: { r: 128, g: 128, b: 128 },
  });
}
