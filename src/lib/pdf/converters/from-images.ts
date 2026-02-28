import { PDFDocument } from "pdf-lib";

export async function imagesToPDF(
  imageFiles: File[],
  pageSize: { width: number; height: number } = { width: 595.28, height: 841.89 } // A4
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  for (const imageFile of imageFiles) {
    const imageBytes = await imageFile.arrayBuffer();
    const imageType = imageFile.type;

    let image;
    if (imageType === "image/jpeg" || imageType === "image/jpg") {
      image = await pdfDoc.embedJpg(imageBytes);
    } else if (imageType === "image/png") {
      image = await pdfDoc.embedPng(imageBytes);
    } else {
      // Skip unsupported formats
      console.warn(`Unsupported image format: ${imageType}`);
      continue;
    }

    const imgDims = image.scale(1);
    
    // Calculate dimensions to fit the page while maintaining aspect ratio
    const pageWidth = pageSize.width;
    const pageHeight = pageSize.height;
    
    let width = imgDims.width;
    let height = imgDims.height;
    
    // Scale image to fit within page margins (20pt margin)
    const maxWidth = pageWidth - 40;
    const maxHeight = pageHeight - 40;
    
    const widthRatio = maxWidth / width;
    const heightRatio = maxHeight / height;
    const scale = Math.min(widthRatio, heightRatio, 1);
    
    width *= scale;
    height *= scale;

    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    
    // Center the image on the page
    const x = (pageWidth - width) / 2;
    const y = (pageHeight - height) / 2;

    page.drawImage(image, {
      x,
      y,
      width,
      height,
    });
  }

  return pdfDoc.save();
}

export const PAGE_SIZES = {
  A4: { width: 595.28, height: 841.89 },
  Letter: { width: 612, height: 792 },
  Legal: { width: 612, height: 1008 },
  A3: { width: 841.89, height: 1190.55 },
  A5: { width: 419.53, height: 595.28 },
};
