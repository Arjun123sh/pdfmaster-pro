"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Scissors } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Tabs, Tab } from "@/components/ui/Tabs";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { splitPDF } from "@/lib/pdf/core/splitter";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";
import JSZip from "jszip";

export default function SplitPage() {
  const tool = getToolById("split")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlobs, setResultBlobs] = React.useState<Blob[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  
  const [splitMode, setSplitMode] = React.useState<"range" | "every">("range");
  const [ranges, setRanges] = React.useState("1-3, 4-6");
  const [everyN, setEveryN] = React.useState(1);

  const IconComponent = getIconByName(tool.icon);

  const tabs: Tab[] = [
    { id: "range", label: "By Range" },
    { id: "every", label: "Split Every N Pages" },
  ];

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

  const handleSplit = async () => {
    if (files.length === 0) return;

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      const fileBuffer = await files[0].file.arrayBuffer();
      const splitResults = await splitPDF(fileBuffer, {
        mode: splitMode,
        ranges: splitMode === "range" ? ranges : undefined,
        everyN: splitMode === "every" ? everyN : undefined,
      });

      clearInterval(progressInterval);
      setProgress(100);

      const blobs = splitResults.map(
        (bytes) => new Blob([new Uint8Array(bytes)], { type: "application/pdf" })
      );
      setResultBlobs(blobs);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to split PDF");
    }
  };

  const handleDownload = async () => {
    if (resultBlobs.length === 1) {
      saveAs(resultBlobs[0], "split_1.pdf");
    } else if (resultBlobs.length > 1) {
      const zip = new JSZip();
      resultBlobs.forEach((blob, index) => {
        zip.file(`split_${index + 1}.pdf`, blob);
      });
      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, "split_pdfs.zip");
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
                <h3 className="font-semibold">Split Options</h3>
                <Tabs
                  tabs={tabs}
                  activeTab={splitMode}
                  onChange={(id) => setSplitMode(id as "range" | "every")}
                />

                {splitMode === "range" && (
                  <Input
                    label="Page Ranges"
                    value={ranges}
                    onChange={(e) => setRanges(e.target.value)}
                    placeholder="e.g., 1-3, 4-6, 7"
                    helperText="Enter page ranges separated by commas"
                  />
                )}

                {splitMode === "every" && (
                  <Input
                    label="Split Every N Pages"
                    type="number"
                    min={1}
                    value={everyN}
                    onChange={(e) => setEveryN(Number(e.target.value))}
                    helperText="Split the PDF every N pages"
                  />
                )}

                <Button size="lg" onClick={handleSplit} className="w-full gap-2">
                  <Scissors className="w-5 h-5" />
                  Split PDF
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlobs.length > 0 && (
          <>
            <DownloadButton
              fileName={resultBlobs.length > 1 ? "split_pdfs.zip" : "split_1.pdf"}
              fileSize={resultBlobs.reduce((acc, b) => acc + b.size, 0)}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Split another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
