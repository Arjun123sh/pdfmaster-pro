export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface UploadResponse {
  fileId: string;
  fileName: string;
  fileSize: number;
  pages: number;
  storagePath: string;
}

export interface ProcessResponse {
  jobId: string;
}

export interface JobStatusResponse {
  id: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  outputFileId?: string;
  outputFileName?: string;
  error?: string;
}

export interface DownloadResponse {
  url: string;
  fileName: string;
  expiresAt: string;
}
