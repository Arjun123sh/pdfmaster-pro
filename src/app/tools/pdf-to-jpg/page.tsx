"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ImageIcon, ArrowRight } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { Slider } from "@/components/ui/Slider";
import { PDFFile } from "@/types/pdf";
import { cn, formatFileSize } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";
import JSZip from "jszip";

// Core logic: PDF.js is used to render PDF to canvas, which is then saved as JPG
export default function PDFToJpgPage() {
  const tool = getToolById("pdf-to-jpg")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlobs, setResultBlobs] = React.useState<Blob[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [quality, setQuality] = React.useState(90);
  const [scale, setScale] = React.useState(2);

  const IconComponent = getIconByName(tool.icon);

  const handleFilesSelected = (newFiles: PDFFile[]) => {
    setFiles(newFiles.slice(0, 1));
    setStatus("idle");
    setResultBlobs([]);
    setProgress(0);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    setFiles([]);
    setStatus("idle");
    setResultBlobs([]);
    setProgress(0);
  };

  const handleConvert = async () => {
    if (files.length === 0) return;

    setStatus("processing");
    setProgress(20); // Initial progress for upload
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", files[0].file);
      formData.append("quality", quality.toString());
      formData.append("scale", scale.toString());

      const response = await fetch("http://localhost:3001/convert", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Server error during conversion");

      const blob = await response.blob();

      // In this setup, we store the ZIP directly as the result
      setResultBlobs([blob]);
      setProgress(100);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to connect to API");
    }
  };


  const handleDownload = () => {
    if (resultBlobs.length === 0) return;
    const fileName = files[0].file.name.replace(".pdf", "") + ".zip";
    saveAs(resultBlobs[0], fileName);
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
                <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--muted)]">
                  <div>
                    <p className="text-sm text-[var(--muted-foreground)]">File Size</p>
                    <p className="font-semibold">{formatFileSize(files[0].size)}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[var(--muted-foreground)]" />
                  <div className="text-right">
                    <p className="text-sm text-[var(--muted-foreground)]">Output</p>
                    <p className="font-semibold">JPG Images</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <Slider
                    label={`Image Quality: ${quality}%`}
                    value={quality}
                    onChange={setQuality}
                    min={10}
                    max={100}
                  />

                  <Slider
                    label={`Scale (Resolution): ${Math.round(scale * 100)}%`}
                    value={scale * 100}
                    onChange={(v) => setScale(v / 100)}
                    min={100}
                    max={300}
                  />
                </div>

                <Button size="lg" onClick={handleConvert} className="w-full gap-2">
                  <ImageIcon className="w-5 h-5" />
                  Convert to JPG
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlobs.length > 0 && (
          <div className="space-y-6">
            <DownloadButton
              fileName={resultBlobs.length > 1 ? "pdf_pages.zip" : "page_1.jpg"}
              fileSize={resultBlobs.reduce((acc, b) => acc + b.size, 0)}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Convert another PDF
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
