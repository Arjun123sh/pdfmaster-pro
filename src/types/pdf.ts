export interface PDFFile {
  id: string;
  file: File;
  name: string;
  size: number;
  pages?: number;
  preview?: string;
  uploadProgress?: number;
  status: "pending" | "uploading" | "uploaded" | "processing" | "completed" | "error";
  error?: string;
}

export interface ProcessingJob {
  id: string;
  tool: ToolType;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  inputFiles: string[];
  outputFileId?: string;
  outputFileName?: string;
  options: Record<string, unknown>;
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
}

export type ToolType =
  | "merge"
  | "split"
  | "compress"
  | "rotate"
  | "organize"
  | "protect"
  | "unlock"
  | "extract-pages"
  | "add-page-numbers"
  | "add-watermark"
  | "repair"
  | "pdf-to-word"
  | "pdf-to-excel"
  | "pdf-to-ppt"
  | "pdf-to-jpg"
  | "pdf-to-png"
  | "word-to-pdf"
  | "excel-to-pdf"
  | "images-to-pdf";

export interface ToolConfig {
  id: ToolType;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: ToolCategory;
  acceptMultiple: boolean;
  acceptedFormats: string[];
  maxFiles?: number;
  maxFileSize?: number;
}

export type ToolCategory =
  | "organize"
  | "optimize"
  | "convert-from-pdf"
  | "convert-to-pdf"
  | "security"
  | "edit";

export interface CompressionOptions {
  level: "low" | "medium" | "high";
}

export interface SplitOptions {
  mode: "range" | "extract" | "every";
  ranges?: string;
  pages?: number[];
  everyN?: number;
}

export interface RotateOptions {
  angle: 90 | 180 | 270;
  pages: "all" | number[];
}

export interface WatermarkOptions {
  text: string;
  fontSize: number;
  opacity: number;
  rotation: number;
  position: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
  color: string;
}

export interface PageNumberOptions {
  position: "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
  format: "1" | "1/n" | "Page 1" | "Page 1 of n";
  startFrom: number;
  fontSize: number;
  margin: number;
}

export interface ProtectOptions {
  password: string;
  permissions: {
    printing: boolean;
    copying: boolean;
    modifying: boolean;
  };
}
