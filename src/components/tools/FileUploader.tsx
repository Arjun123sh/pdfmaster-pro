"use client";

import * as React from "react";
import { useDropzone, Accept } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, File, X, AlertCircle, CheckCircle } from "lucide-react";
import { cn, formatFileSize, generateId, truncateFilename } from "@/lib/utils";
import { PDFFile } from "@/types/pdf";
import { Progress } from "@/components/ui/Progress";
import { Button } from "@/components/ui/Button";
import {
  MAX_FILE_SIZE,
  MAX_FILES_PER_UPLOAD,
} from "@/config/constants";

interface FileUploaderProps {
  onFilesSelected: (files: PDFFile[]) => void;
  accept?: Accept;
  maxFiles?: number;
  maxSize?: number;
  multiple?: boolean;
  files: PDFFile[];
  onRemoveFile: (id: string) => void;
  onClearAll: () => void;
  className?: string;
  disabled?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({
  onFilesSelected,
  accept = { "application/pdf": [".pdf"] },
  maxFiles = MAX_FILES_PER_UPLOAD,
  maxSize = MAX_FILE_SIZE,
  multiple = true,
  files,
  onRemoveFile,
  onClearAll,
  className,
  disabled = false,
}) => {
  const [error, setError] = React.useState<string | null>(null);

  const onDrop = React.useCallback(
    (acceptedFiles: File[], rejectedFiles: unknown[]) => {
      setError(null);

      if (rejectedFiles.length > 0) {
        setError("Some files were rejected. Please check file type and size.");
      }

      if (files.length + acceptedFiles.length > maxFiles) {
        setError(`Maximum ${maxFiles} files allowed.`);
        return;
      }

      const newFiles: PDFFile[] = acceptedFiles.map((file) => ({
        id: generateId(),
        file,
        name: file.name,
        size: file.size,
        status: "pending" as const,
      }));

      onFilesSelected(newFiles);
    },
    [files.length, maxFiles, onFilesSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles: maxFiles - files.length,
    maxSize,
    multiple,
    disabled: disabled || files.length >= maxFiles,
  });

  const getStatusIcon = (status: PDFFile["status"]) => {
    switch (status) {
      case "uploading":
      case "processing":
        return <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />;
      case "completed":
      case "uploaded":
        return <CheckCircle className="w-4 h-4 text-success-500" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-error-500" />;
      default:
        return <File className="w-4 h-4 text-primary-500" />;
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={cn(
          "drop-zone",
          isDragActive && "active",
          disabled && "opacity-50 cursor-not-allowed",
          files.length >= maxFiles && "opacity-50 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4 p-8">
          <motion.div
            animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
            className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-950 flex items-center justify-center"
          >
            <Upload className="w-8 h-8 text-primary-600" />
          </motion.div>
          <div className="text-center">
            <p className="text-lg font-semibold mb-1">
              {isDragActive ? "Drop files here" : "Drag & drop files here"}
            </p>
            <p className="text-sm text-[var(--muted-foreground)]">
              or click to browse from your computer
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
            <span>Max {formatFileSize(maxSize)} per file</span>
            <span>|</span>
            <span>Up to {maxFiles} files</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 p-3 rounded-lg bg-error-50 dark:bg-error-500/10 text-error-600 text-sm"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">
              {files.length} file{files.length !== 1 ? "s" : ""} selected
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="text-error-500 hover:text-error-600 hover:bg-error-50 dark:hover:bg-error-950"
            >
              Clear all
            </Button>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
            <AnimatePresence>
              {files.map((file, index) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]"
                >
                  <div className="flex-shrink-0">
                    {getStatusIcon(file.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {truncateFilename(file.name, 40)}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {formatFileSize(file.size)}
                      {file.pages && ` | ${file.pages} pages`}
                    </p>
                    {file.uploadProgress !== undefined && file.uploadProgress < 100 && (
                      <Progress
                        value={file.uploadProgress}
                        size="sm"
                        className="mt-2"
                      />
                    )}
                    {file.error && (
                      <p className="text-xs text-error-500 mt-1">{file.error}</p>
                    )}
                  </div>
                  <button
                    onClick={() => onRemoveFile(file.id)}
                    className="flex-shrink-0 p-1 rounded-md hover:bg-[var(--muted)] transition-colors"
                    disabled={file.status === "uploading" || file.status === "processing"}
                  >
                    <X className="w-4 h-4 text-[var(--muted-foreground)]" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
};

export { FileUploader };
