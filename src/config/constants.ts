export const APP_NAME = "PDFMaster Pro";

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
export const MAX_FILES_PER_UPLOAD = 20;
export const ALLOWED_PDF_TYPES = ["application/pdf"];
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/bmp"];
export const ALLOWED_DOCUMENT_TYPES = [
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

export const FILE_RETENTION_HOURS = 24;

export const COMPRESSION_QUALITY = {
  low: 0.9,
  medium: 0.7,
  high: 0.5,
};

export const ROTATION_ANGLES = [90, 180, 270] as const;

export const WATERMARK_POSITIONS = [
  "center",
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
] as const;

export const PAGE_NUMBER_POSITIONS = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const;

export const PAGE_NUMBER_FORMATS = [
  "1",
  "1/n",
  "Page 1",
  "Page 1 of n",
] as const;

export const API_ROUTES = {
  upload: "/api/upload",
  download: "/api/download",
  status: "/api/status",
  tools: {
    merge: "/api/tools/merge",
    split: "/api/tools/split",
    compress: "/api/tools/compress",
    rotate: "/api/tools/rotate",
    organize: "/api/tools/organize",
    protect: "/api/tools/protect",
    unlock: "/api/tools/unlock",
    extractPages: "/api/tools/extract-pages",
    addPageNumbers: "/api/tools/add-page-numbers",
    addWatermark: "/api/tools/add-watermark",
    repair: "/api/tools/repair",
    pdfToWord: "/api/tools/convert/to-word",
    pdfToExcel: "/api/tools/convert/to-excel",
    pdfToPpt: "/api/tools/convert/to-ppt",
    pdfToJpg: "/api/tools/convert/to-image",
    pdfToPng: "/api/tools/convert/to-image",
    wordToPdf: "/api/tools/convert/from-word",
    excelToPdf: "/api/tools/convert/from-excel",
    imagesToPdf: "/api/tools/convert/from-images",
  },
};
