"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Hash } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { Slider } from "@/components/ui/Slider";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { addPageNumbers, PageNumberPosition, PageNumberFormat } from "@/lib/pdf/enhancements/page-numbers";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function PageNumbersPage() {
  const tool = getToolById("add-page-numbers")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  
  const [position, setPosition] = React.useState<PageNumberPosition>("bottom-center");
  const [format, setFormat] = React.useState<PageNumberFormat>("1");
  const [startFrom, setStartFrom] = React.useState(1);
  const [fontSize, setFontSize] = React.useState(12);
  const [margin, setMargin] = React.useState(30);

  const IconComponent = getIconByName(tool.icon);

  const positionOptions = [
    { value: "top-left", label: "Top Left" },
    { value: "top-center", label: "Top Center" },
    { value: "top-right", label: "Top Right" },
    { value: "bottom-left", label: "Bottom Left" },
    { value: "bottom-center", label: "Bottom Center" },
    { value: "bottom-right", label: "Bottom Right" },
  ];

  const formatOptions = [
    { value: "1", label: "1, 2, 3..." },
    { value: "1/n", label: "1/10, 2/10..." },
    { value: "Page 1", label: "Page 1, Page 2..." },
    { value: "Page 1 of n", label: "Page 1 of 10..." },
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

  const handleAddPageNumbers = async () => {
    if (files.length === 0) return;

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 90));
      }, 150);

      const fileBuffer = await files[0].file.arrayBuffer();
      const numberedBytes = await addPageNumbers(fileBuffer, {
        position,
        format,
        startFrom,
        fontSize,
        margin,
      });

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(numberedBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to add page numbers");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_numbered.pdf");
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
                <h3 className="font-semibold">Page Number Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Position</label>
                    <Dropdown
                      options={positionOptions}
                      value={position}
                      onChange={(val) => setPosition(val as PageNumberPosition)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Format</label>
                    <Dropdown
                      options={formatOptions}
                      value={format}
                      onChange={(val) => setFormat(val as PageNumberFormat)}
                    />
                  </div>
                </div>

                <Input
                  type="number"
                  label="Start numbering from"
                  value={startFrom}
                  onChange={(e) => setStartFrom(Number(e.target.value))}
                  min={1}
                />

                <Slider
                  label="Font Size"
                  value={fontSize}
                  onChange={setFontSize}
                  min={8}
                  max={24}
                />

                <Slider
                  label="Margin (from edge)"
                  value={margin}
                  onChange={setMargin}
                  min={10}
                  max={100}
                />

                <Button size="lg" onClick={handleAddPageNumbers} className="w-full gap-2">
                  <Hash className="w-5 h-5" />
                  Add Page Numbers
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_numbered.pdf") || "numbered.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Add numbers to another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
