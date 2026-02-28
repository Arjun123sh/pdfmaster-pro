"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ImagePlus, ArrowRight } from "lucide-react";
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

export default function PDFToPngPage() {
  const tool = getToolById("pdf-to-png")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlobs, setResultBlobs] = React.useState<Blob[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [scale, setScale] = React.useState(2);

  const IconComponent = getIconByName(tool.icon);

  const handleFilesSelected = (newFiles: PDFFile[]) => {
    setFiles(newFiles.slice(0, 1));
    setStatus("idle");
    setResultBlobs([]);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    setFiles([]);
    setStatus("idle");
    setResultBlobs([]);
  };

  // Inside your PDFToPngPage component:

const handleConvert = async () => {
  if (files.length === 0) return;

  setStatus("processing");
  setProgress(10); // Indicate upload started
  setError(null);

  try {
    const formData = new FormData();
    formData.append("file", files[0].file);
    formData.append("scale", scale.toString());

    const response = await fetch("http://localhost:3001/convert-to-png", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) throw new Error("Conversion failed on server");

    const zipBlob = await response.blob();
    
    // Store the resulting ZIP blob
    setResultBlobs([zipBlob]);
    setProgress(100);
    setStatus("completed");
  } catch (err) {
    setStatus("error");
    setError(err instanceof Error ? err.message : "Failed to connect to API");
  }
};

const handleDownload = () => {
  if (resultBlobs.length === 0) return;
  // The API returns a ZIP directly
  saveAs(resultBlobs[0], `${files[0].file.name.replace(".pdf", "")}_pngs.zip`);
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
                    <p className="font-semibold">PNG Images</p>
                  </div>
                </div>

                <Slider
                  label="Scale (Resolution)"
                  value={scale * 100}
                  onChange={(v) => setScale(v / 100)}
                  min={100}
                  max={300}
                />

                <Button size="lg" onClick={handleConvert} className="w-full gap-2">
                  <ImagePlus className="w-5 h-5" />
                  Convert to PNG
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlobs.length > 0 && (
          <>
            <DownloadButton
              fileName={resultBlobs.length > 1 ? "pdf_pages.zip" : "page_1.png"}
              fileSize={resultBlobs.reduce((acc, b) => acc + b.size, 0)}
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
