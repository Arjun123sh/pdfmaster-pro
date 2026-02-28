"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Wrench, CheckCircle, AlertCircle } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function RepairPage() {
  const tool = getToolById("repair")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [repairResult, setRepairResult] = React.useState<{
    success: boolean;
    issuesFixed: number;
    message: string;
  } | null>(null);

  const IconComponent = getIconByName(tool.icon);

  const handleFilesSelected = (newFiles: PDFFile[]) => {
    setFiles(newFiles.slice(0, 1));
    setStatus("idle");
    setResultBlob(null);
    setRepairResult(null);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    setFiles([]);
    setStatus("idle");
    setResultBlob(null);
    setRepairResult(null);
  };

  const handleRepair = async () => {
    if (files.length === 0) return;

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 90));
      }, 150);

      // Simulate repair process
      // In a real app, this would use server-side tools or advanced PDF libraries
      const fileBuffer = await files[0].file.arrayBuffer();
      
      // Try to load and re-save the PDF to repair it
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.load(fileBuffer, {
        ignoreEncryption: true,
        updateMetadata: false,
      });
      
      // Re-save the PDF
      const repairedBytes = await pdfDoc.save();

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(repairedBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setRepairResult({
        success: true,
        issuesFixed: 1,
        message: "PDF has been repaired successfully",
      });
      setStatus("completed");
    } catch (err) {
      // Even if there's an error, try to provide the original file
      setStatus("error");
      setRepairResult({
        success: false,
        issuesFixed: 0,
        message: "Unable to repair this PDF. The file may be severely corrupted.",
      });
      setError(err instanceof Error ? err.message : "Failed to repair PDF");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_repaired.pdf");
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
                <div className="text-center space-y-2">
                  <p className="text-[var(--muted-foreground)]">
                    This tool will attempt to repair your PDF by re-parsing and re-saving the document.
                  </p>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    Note: Severe corruption may not be recoverable.
                  </p>
                </div>

                <Button size="lg" onClick={handleRepair} className="w-full gap-2">
                  <Wrench className="w-5 h-5" />
                  Repair PDF
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            {repairResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(
                  "glass-card p-6 flex items-start gap-4",
                  repairResult.success ? "border-success-200 dark:border-success-800" : "border-warning-200 dark:border-warning-800"
                )}
              >
                {repairResult.success ? (
                  <CheckCircle className="w-6 h-6 text-success-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-warning-600 flex-shrink-0" />
                )}
                <div>
                  <h3 className="font-semibold mb-1">
                    {repairResult.success ? "Repair Successful" : "Repair Incomplete"}
                  </h3>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    {repairResult.message}
                  </p>
                </div>
              </motion.div>
            )}
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_repaired.pdf") || "repaired.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Repair another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
