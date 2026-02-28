"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { FileOutput } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { extractPages } from "@/lib/pdf/core/splitter";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function ExtractPagesPage() {
  const tool = getToolById("extract-pages")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pageSelection, setPageSelection] = React.useState("1,2,3");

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

  const parsePages = (input: string): number[] => {
    const pages: number[] = [];
    const parts = input.split(",").map((s) => s.trim());
    
    for (const part of parts) {
      if (part.includes("-")) {
        const [start, end] = part.split("-").map(Number);
        for (let i = start; i <= end; i++) {
          if (i > 0 && !pages.includes(i)) pages.push(i);
        }
      } else {
        const num = Number(part);
        if (num > 0 && !pages.includes(num)) pages.push(num);
      }
    }
    
    return pages.sort((a, b) => a - b);
  };

  const handleExtract = async () => {
    if (files.length === 0) return;
    
    const pages = parsePages(pageSelection);
    if (pages.length === 0) {
      setError("Please enter valid page numbers");
      return;
    }

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 90));
      }, 150);

      const fileBuffer = await files[0].file.arrayBuffer();
      const extractedBytes = await extractPages(fileBuffer, pages);

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(extractedBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to extract pages");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_extracted.pdf");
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
                <Input
                  label="Pages to Extract"
                  value={pageSelection}
                  onChange={(e) => setPageSelection(e.target.value)}
                  placeholder="e.g., 1,2,3 or 1-5 or 1,3,5-10"
                  helperText="Enter page numbers or ranges separated by commas"
                />

                <Button size="lg" onClick={handleExtract} className="w-full gap-2">
                  <FileOutput className="w-5 h-5" />
                  Extract Pages
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_extracted.pdf") || "extracted.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Extract from another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
