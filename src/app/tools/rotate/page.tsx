"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { RotateCw, RotateCcw, RefreshCw } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { rotatePDF, RotationAngle } from "@/lib/pdf/core/rotator";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function RotatePage() {
  const tool = getToolById("rotate")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [rotation, setRotation] = React.useState<RotationAngle>(90);

  const IconComponent = getIconByName(tool.icon);

  const rotationOptions = [
    { angle: 90 as const, label: "90 Clockwise", icon: RotateCw },
    { angle: 180 as const, label: "180", icon: RefreshCw },
    { angle: 270 as const, label: "90 Counter-clockwise", icon: RotateCcw },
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

  const handleRotate = async () => {
    if (files.length === 0) return;

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 90));
      }, 150);

      const fileBuffer = await files[0].file.arrayBuffer();
      const rotatedBytes = await rotatePDF(fileBuffer, rotation);

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(rotatedBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to rotate PDF");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_rotated.pdf");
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
                className="glass-card p-6 space-y-6"
              >
                <h3 className="font-semibold">Rotation Direction</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {rotationOptions.map((option) => (
                    <button
                      key={option.angle}
                      onClick={() => setRotation(option.angle)}
                      className={cn(
                        "p-6 rounded-xl border-2 text-center transition-all",
                        rotation === option.angle
                          ? "border-primary-500 bg-primary-50 dark:bg-primary-950"
                          : "border-[var(--border)] hover:border-primary-300"
                      )}
                    >
                      <option.icon className="w-8 h-8 mx-auto mb-2 text-primary-600" />
                      <p className="font-semibold">{option.label}</p>
                    </button>
                  ))}
                </div>

                <Button size="lg" onClick={handleRotate} className="w-full gap-2">
                  <RotateCw className="w-5 h-5" />
                  Rotate All Pages
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_rotated.pdf") || "rotated.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Rotate another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
