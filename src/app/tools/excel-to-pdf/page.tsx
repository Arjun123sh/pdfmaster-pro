"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Sheet, ArrowRight } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { PDFFile } from "@/types/pdf";
import { cn, formatFileSize } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function ExcelToPDFPage() {
  const tool = getToolById("excel-to-pdf")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const IconComponent = getIconByName(tool.icon);

  const handleFilesSelected = (newFiles: PDFFile[]) => {
    setFiles(newFiles.slice(0, 1));
    setStatus("idle");
    setResultBlob(null);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    setFiles([]);
    setStatus("idle");
    setResultBlob(null);
  };

  const handleConvert = async () => {
    if (files.length === 0) return;

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 90));
      }, 200);

      // Note: Real Excel to PDF conversion requires server-side processing
      // This is a placeholder that extracts text and creates a basic PDF

      const fileBuffer = await files[0].file.arrayBuffer();
      const { PDFDocument, StandardFonts } = await import("pdf-lib");
      const JSZip = (await import("jszip")).default;
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

      // Helper: strip non-WinAnsi characters (control chars, etc.)
      const sanitize = (str: string) =>
        str.replace(/[^\x20-\x7E\xA0-\xFF]/g, "").trim();

      const rows: string[][] = [];

      try {
        // .xlsx files are ZIP archives containing XML
        const zip = await JSZip.loadAsync(fileBuffer);
        const sheetFile = zip.file("xl/worksheets/sheet1.xml");
        const sharedStringsFile = zip.file("xl/sharedStrings.xml");

        if (sheetFile) {
          // Parse shared strings (xlsx stores cell text in a shared table)
          const sharedStrings: string[] = [];
          if (sharedStringsFile) {
            const ssXml = await sharedStringsFile.async("text");
            const ssMatches = ssXml.match(/<t[^>]*>([^<]*)<\/t>/g) || [];
            for (const m of ssMatches) {
              const text = m.replace(/<t[^>]*>/, "").replace(/<\/t>/, "");
              sharedStrings.push(text);
            }
          }

          const sheetXml = await sheetFile.async("text");
          // Extract rows from sheet XML
          const rowMatches = sheetXml.match(/<row[^>]*>[\s\S]*?<\/row>/g) || [];
          for (const rowXml of rowMatches) {
            const cellMatches = rowXml.match(/<c[^>]*>[\s\S]*?<\/c>/g) || [];
            const row: string[] = [];
            for (const cellXml of cellMatches) {
              const isSharedString = /t="s"/.test(cellXml);
              const valueMatch = cellXml.match(/<v>([^<]*)<\/v>/);
              if (valueMatch) {
                if (isSharedString) {
                  const idx = parseInt(valueMatch[1], 10);
                  row.push(sanitize(sharedStrings[idx] || ""));
                } else {
                  row.push(sanitize(valueMatch[1]));
                }
              } else {
                row.push("");
              }
            }
            if (row.some((c) => c.length > 0)) {
              rows.push(row);
            }
          }
        }
      } catch {
        // Fallback for .xls or corrupted xlsx: decode as text and sanitize
        const rawText = new TextDecoder("utf-8", { fatal: false }).decode(fileBuffer);
        const lines = rawText.split("\n");
        for (const line of lines) {
          const clean = sanitize(line);
          if (clean.length > 0) {
            rows.push([clean]);
          }
        }
      }

      if (rows.length === 0) {
        rows.push(["No data could be extracted from this file."]);
      }

      // Render rows into PDF as a table
      const pageWidth = 595; // A4
      const pageHeight = 842;
      const margin = 40;
      const fontSize = 9;
      const lineHeight = fontSize * 1.6;
      const maxCols = Math.max(...rows.map((r) => r.length), 1);
      const colWidth = (pageWidth - margin * 2) / maxCols;

      let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      let y = pageHeight - margin;

      for (const row of rows) {
        if (y < margin + lineHeight) {
          currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
        }

        for (let c = 0; c < row.length; c++) {
          const cellText = row[c].slice(0, Math.floor(colWidth / (fontSize * 0.5)));
          currentPage.drawText(cellText, {
            x: margin + c * colWidth,
            y,
            size: fontSize,
            font,
          });
        }
        y -= lineHeight;
      }

      const pdfBytes = await pdfDoc.save();

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to convert Excel to PDF. This feature requires server-side processing.");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(/\.(xls|xlsx)$/i, ".pdf");
      saveAs(resultBlob, newName);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto text-center mb-12"
      >
        <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6", tool.color)}>
          <IconComponent className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{tool.name}</h1>
        <p className="text-lg text-[var(--muted-foreground)]">{tool.description}</p>
      </motion.div>

      <div className="max-w-4xl mx-auto space-y-6">
        {status !== "completed" && (
          <>
            <FileUploader
              files={files}
              onFilesSelected={handleFilesSelected}
              onRemoveFile={handleRemoveFile}
              onClearAll={handleClearAll}
              accept={{
                "application/vnd.ms-excel": [".xls"],
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"]
              }}
              multiple={false}
              maxFiles={1}
            />

            {files.length > 0 && status === "idle" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 space-y-4"
              >
                <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--muted)]">
                  <div>
                    <p className="text-sm text-[var(--muted-foreground)]">File Size</p>
                    <p className="font-semibold">{formatFileSize(files[0].size)}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[muted-foreground]" />
                  <div className="text-right">
                    <p className="text-sm text-[var(--muted-foreground)]">Output</p>
                    <p className="font-semibold">PDF</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-warning-50 dark:bg-warning-950 border border-warning-200 dark:border-warning-800">
                  <p className="text-sm text-warning-800 dark:text-warning-200">
                    Note: This is a text extraction demo. Full XLSX to PDF conversion requires server-side processing.
                  </p>
                </div>

                <Button size="lg" onClick={handleConvert} className="w-full gap-2">
                  <Sheet className="w-5 h-5" />
                  Convert to PDF
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName={files[0]?.name.replace(/\.(xls|xlsx)$/i, ".pdf") || "converted.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Convert another file
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
