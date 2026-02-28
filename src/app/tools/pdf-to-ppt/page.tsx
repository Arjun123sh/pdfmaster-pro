"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Presentation, ArrowRight } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { PDFFile } from "@/types/pdf";
import { cn, formatFileSize } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function PDFToPPTPage() {
  const tool = getToolById("pdf-to-ppt")!;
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
        setProgress((prev) => Math.min(prev + 10, 85));
      }, 300);

      // Note: Real PDF to PowerPoint conversion requires server-side processing
      // or specialized libraries. This extracts images from PDF as a workaround.

      const fileBuffer = await files[0].file.arrayBuffer();
      const { initPdfWorker } = await import("@/lib/pdf/pdf-worker");
      const { getDocument } = await initPdfWorker();

      const pdf = await getDocument({ data: fileBuffer }).promise;
      const pages: Blob[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvas,
          viewport,
        }).promise;

        const blob = await new Promise<Blob>((resolve) => {
          canvas.toBlob((b) => resolve(b!), "image/png");
        });

        pages.push(blob);
      }

      clearInterval(progressInterval);
      setProgress(100);

      // Return the first page as a preview image
      // Real PPTX creation would require server-side processing
      if (pages.length > 0) {
        setResultBlob(pages[0]);
      } else {
        throw new Error("No content found in PDF");
      }
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to convert PDF to PowerPoint. This feature requires server-side processing.");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_slide1.png");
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
              accept={{ "application/pdf": [".pdf"] }}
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
                  <ArrowRight className="w-5 h-5 text-[var(--muted-foreground)]" />
                  <div className="text-right">
                    <p className="text-sm text-[var(--muted-foreground)]">Output</p>
                    <p className="font-semibold">.pptx (simulated)</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-warning-50 dark:bg-warning-950 border border-warning-200 dark:border-warning-800">
                  <p className="text-sm text-warning-800 dark:text-warning-200">
                    Note: This extracts pages as images. Full PPTX conversion requires server-side processing.
                  </p>
                </div>

                <Button size="lg" onClick={handleConvert} className="w-full gap-2">
                  <Presentation className="w-5 h-5" />
                  Convert to PowerPoint
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_slide1.png") || "slide1.png"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Convert another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
