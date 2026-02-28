"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Download, FileDown, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn, formatFileSize } from "@/lib/utils";

interface DownloadButtonProps {
  fileName?: string;
  fileSize?: number;
  downloadUrl?: string;
  onDownload?: () => void;
  isReady?: boolean;
  className?: string;
}

const DownloadButton: React.FC<DownloadButtonProps> = ({
  fileName = "processed.pdf",
  fileSize,
  downloadUrl,
  onDownload,
  isReady = false,
  className,
}) => {
  const [downloaded, setDownloaded] = React.useState(false);

  const handleDownload = async () => {
    if (onDownload) {
      onDownload();
    } else if (downloadUrl) {
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  if (!isReady) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "p-6 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 text-white",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
          <FileDown className="w-7 h-7" />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h3 className="font-semibold text-lg">{fileName}</h3>
          {fileSize && (
            <p className="text-sm text-white/80">{formatFileSize(fileSize)}</p>
          )}
        </div>
        <Button
          onClick={handleDownload}
          variant="secondary"
          size="lg"
          className="bg-white text-primary-600 hover:bg-white/90 gap-2 w-full sm:w-auto"
        >
          {downloaded ? (
            <>
              <CheckCircle className="w-5 h-5" />
              Downloaded
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              Download
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
};

export { DownloadButton };
