"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Minimize2, ArrowRight } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { PDFFile } from "@/types/pdf";
import { cn, formatFileSize } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { compressPDF, CompressionLevel, getCompressionEstimate } from "@/lib/pdf/core/compressor";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function CompressPage() {
  const tool = getToolById("compress")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [compressionLevel, setCompressionLevel] = React.useState<CompressionLevel>("medium");

  const IconComponent = getIconByName(tool.icon);

  const compressionOptions = [
    { level: "low" as const, label: "Low", description: "Minimal compression, best quality" },
    { level: "medium" as const, label: "Medium", description: "Balanced compression and quality" },
    { level: "high" as const, label: "High", description: "Maximum compression, smaller file" },
  ];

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

  const handleCompress = async () => {
    if (files.length === 0) return;

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      const fileBuffer = await files[0].file.arrayBuffer();
      const compressedBytes = await compressPDF(fileBuffer, compressionLevel);

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(compressedBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to compress PDF");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_compressed.pdf");
      saveAs(resultBlob, newName);
    }
  };

  const originalSize = files[0]?.size || 0;
  const estimatedSize = getCompressionEstimate(originalSize, compressionLevel);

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
                className="glass-card p-6 space-y-6"
              >
                <h3 className="font-semibold">Compression Level</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {compressionOptions.map((option) => (
                    <button
                      key={option.level}
                      onClick={() => setCompressionLevel(option.level)}
                      className={cn(
                        "p-4 rounded-xl border-2 text-left transition-all",
                        compressionLevel === option.level
                          ? "border-primary-500 bg-primary-50 dark:bg-primary-950"
                          : "border-[var(--border)] hover:border-primary-300"
                      )}
                    >
                      <p className="font-semibold">{option.label}</p>
                      <p className="text-sm text-[var(--muted-foreground)]">{option.description}</p>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--muted)]">
                  <div>
                    <p className="text-sm text-[var(--muted-foreground)]">Original Size</p>
                    <p className="font-semibold">{formatFileSize(originalSize)}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[var(--muted-foreground)]" />
                  <div className="text-right">
                    <p className="text-sm text-[var(--muted-foreground)]">Estimated Size</p>
                    <p className="font-semibold text-success-600">{formatFileSize(estimatedSize)}</p>
                  </div>
                </div>

                <Button size="lg" onClick={handleCompress} className="w-full gap-2">
                  <Minimize2 className="w-5 h-5" />
                  Compress PDF
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <div className="glass-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--muted-foreground)]">Original</p>
                  <p className="font-semibold">{formatFileSize(originalSize)}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-[var(--muted-foreground)]" />
                <div className="text-right">
                  <p className="text-sm text-[var(--muted-foreground)]">Compressed</p>
                  <p className="font-semibold text-success-600">{formatFileSize(resultBlob.size)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-[var(--muted-foreground)]">Saved</p>
                  <p className="font-semibold text-primary-600">
                    {Math.round((1 - resultBlob.size / originalSize) * 100)}%
                  </p>
                </div>
              </div>
            </div>
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_compressed.pdf") || "compressed.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Compress another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
