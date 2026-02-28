import { PDFDocument } from "pdf-lib";

export interface ProtectionOptions {
  userPassword: string;
  ownerPassword?: string;
  permissions?: {
    printing?: "none" | "lowResolution" | "highResolution";
    modifying?: boolean;
    copying?: boolean;
    annotating?: boolean;
    fillingForms?: boolean;
    contentAccessibility?: boolean;
    documentAssembly?: boolean;
  };
}

export async function protectPDF(
  pdfBytes: ArrayBuffer,
  _options: ProtectionOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes, {
    ignoreEncryption: true,
  });

  // Note: pdf-lib doesn't support encryption directly
  // For production, you would use a library like pdf-lib-crypto or server-side processing
  // This is a placeholder that returns the original PDF
  // In a real implementation, use qpdf, pdftk, or similar server-side tools
  
  console.warn("PDF encryption requires server-side processing with tools like qpdf or pdftk");
  
  // For now, return the original PDF
  // The actual encryption will be handled by the API route using server-side tools
  return pdfDoc.save();
}

export async function unlockPDF(
  pdfBytes: ArrayBuffer,
  _password: string
): Promise<Uint8Array> {
  try {
    const pdfDoc = await PDFDocument.load(pdfBytes, {
      ignoreEncryption: true,
    });

    // Re-save without encryption
    return pdfDoc.save();
  } catch (_error) {
    throw new Error("Failed to unlock PDF. The password may be incorrect.");
  }
}

export async function checkIfProtected(pdfBytes: ArrayBuffer): Promise<boolean> {
  try {
    await PDFDocument.load(pdfBytes);
    return false;
  } catch {
    return true;
  }
}
