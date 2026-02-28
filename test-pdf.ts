import fs from "fs";
import path from "path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

async function createDummyPDF(text: string): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    page.drawText(text, { x: 50, y: 700, size: 30, font, color: rgb(0, 0, 0) });
    return pdfDoc.save();
}

async function runTests() {
    console.log("Starting PDF functional tests...");

    try {
        const dummy1 = await createDummyPDF("File 1");
        const dummy2 = await createDummyPDF("File 2");

        // Test Merger
        console.log("Testing Merger...");
        const { mergePDFs } = await import("./src/lib/pdf/core/merger.ts");
        const merged = await mergePDFs([dummy1.buffer, dummy2.buffer]);
        const mergedDoc = await PDFDocument.load(merged);
        if (mergedDoc.getPageCount() !== 2) throw new Error(`Merger failed: Expected 2 pages, got ${mergedDoc.getPageCount()}`);
        console.log("Merger OK");

        // Test Splitter
        console.log("Testing Splitter...");
        const { splitPDF } = await import("./src/lib/pdf/core/splitter.ts");
        const splitResults = await splitPDF(merged.buffer, { mode: "extract", pages: [1] });
        if (splitResults.length !== 1) throw new Error("Splitter failed");
        console.log("Splitter OK");

        // Test Compressor
        console.log("Testing Compressor...");
        const { compressPDF } = await import("./src/lib/pdf/core/compressor.ts");
        const compressed = await compressPDF(merged.buffer, "medium");
        if (!compressed) throw new Error("Compressor failed");
        console.log("Compressor OK");

        console.log("All tests passed!");
    } catch (err) {
        console.error("Test failed:", err);
    }
}

runTests();
