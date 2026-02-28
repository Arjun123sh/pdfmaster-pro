"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Droplets } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { Slider } from "@/components/ui/Slider";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { addTextWatermark, WatermarkPosition } from "@/lib/pdf/enhancements/watermark";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function WatermarkPage() {
  const tool = getToolById("add-watermark")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  
  const [watermarkText, setWatermarkText] = React.useState("CONFIDENTIAL");
  const [position, setPosition] = React.useState<WatermarkPosition>("diagonal");
  const [fontSize, setFontSize] = React.useState(48);
  const [opacity, setOpacity] = React.useState(0.3);

  const IconComponent = getIconByName(tool.icon);

  const positionOptions = [
    { value: "center", label: "Center" },
    { value: "diagonal", label: "Diagonal" },
    { value: "top-left", label: "Top Left" },
    { value: "top-right", label: "Top Right" },
    { value: "bottom-left", label: "Bottom Left" },
    { value: "bottom-right", label: "Bottom Right" },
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

  const handleAddWatermark = async () => {
    if (files.length === 0 || !watermarkText) return;

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 90));
      }, 150);

      const fileBuffer = await files[0].file.arrayBuffer();
      const watermarkedBytes = await addTextWatermark(fileBuffer, {
        text: watermarkText,
        position,
        fontSize,
        opacity,
        rotation: position === "diagonal" ? -45 : 0,
        color: { r: 128, g: 128, b: 128 },
      });

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(watermarkedBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to add watermark");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_watermarked.pdf");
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
                <h3 className="font-semibold">Watermark Settings</h3>
                
                <Input
                  label="Watermark Text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="Enter watermark text"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Dropdown
                    options={positionOptions}
                    value={position}
                    onChange={(val) => setPosition(val as WatermarkPosition)}
                    placeholder="Select position"
                  />
                </div>

                <Slider
                  label="Font Size"
                  value={fontSize}
                  onChange={setFontSize}
                  min={12}
                  max={120}
                />

                <Slider
                  label="Opacity"
                  value={Math.round(opacity * 100)}
                  onChange={(val) => setOpacity(val / 100)}
                  min={10}
                  max={100}
                />

                <Button 
                  size="lg" 
                  onClick={handleAddWatermark} 
                  disabled={!watermarkText} 
                  className="w-full gap-2"
                >
                  <Droplets className="w-5 h-5" />
                  Add Watermark
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_watermarked.pdf") || "watermarked.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Add watermark to another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
