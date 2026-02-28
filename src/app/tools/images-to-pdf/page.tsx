"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { imagesToPDF, PAGE_SIZES } from "@/lib/pdf/converters/from-images";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function ImagesToPdfPage() {
  const tool = getToolById("images-to-pdf")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pageSize, setPageSize] = React.useState("A4");

  const IconComponent = getIconByName(tool.icon);

  const pageSizeOptions = Object.keys(PAGE_SIZES).map((key) => ({
    value: key,
    label: key,
  }));

  const handleFilesSelected = (newFiles: PDFFile[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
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
    setProgress(10);
    setError(null);

    try {
      const formData = new FormData();
      // Append each file to the "files" field for multer.array('files')
      files.forEach((f) => {
        formData.append("files", f.file);
      });
      formData.append("pageSize", pageSize);

      const response = await fetch("http://localhost:3001/images-to-pdf", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Server failed to generate PDF");

      const blob = await response.blob();
      setResultBlob(blob);
      setProgress(100);
      setStatus("completed");
    } catch (err) {
      console.error(err);
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to convert images");
    }
  };


  const handleDownload = () => {
    if (resultBlob) {
      saveAs(resultBlob, "images_to_pdf.pdf");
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
              accept={{
                "image/jpeg": [".jpg", ".jpeg"],
                "image/png": [".png"],
                "image/gif": [".gif"],
                "image/webp": [".webp"],
                "image/bmp": [".bmp"],
              }}
              multiple={true}
              maxFiles={50}
            />

            {files.length > 0 && status === "idle" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 space-y-6"
              >
                <h3 className="font-semibold">Page Settings</h3>
                
                <div>
                  <label className="block text-sm font-medium mb-1.5">Page Size</label>
                  <Dropdown
                    options={pageSizeOptions}
                    value={pageSize}
                    onChange={setPageSize}
                  />
                </div>

                <p className="text-sm text-[var(--muted-foreground)]">
                  Images will be placed one per page, centered and scaled to fit.
                </p>

                <Button size="lg" onClick={handleConvert} className="w-full gap-2">
                  <FileText className="w-5 h-5" />
                  Convert {files.length} image{files.length !== 1 ? "s" : ""} to PDF
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName="images_to_pdf.pdf"
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Convert more images
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
