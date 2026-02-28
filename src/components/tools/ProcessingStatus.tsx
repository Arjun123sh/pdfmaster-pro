"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProcessingStatusProps {
  status: "idle" | "processing" | "completed" | "error";
  progress?: number;
  message?: string;
  error?: string;
  className?: string;
}

const ProcessingStatus: React.FC<ProcessingStatusProps> = ({
  status,
  progress = 0,
  message,
  error,
  className,
}) => {
  if (status === "idle") return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={cn(
        "p-6 rounded-2xl border",
        status === "processing" && "bg-primary-50 dark:bg-primary-950 border-primary-200 dark:border-primary-800",
        status === "completed" && "bg-success-50 dark:bg-success-500/10 border-success-200 dark:border-success-800",
        status === "error" && "bg-error-50 dark:bg-error-500/10 border-error-200 dark:border-error-800",
        className
      )}
    >
      <div className="flex items-center gap-4">
        {/* Icon */}
        <div className="flex-shrink-0">
          {status === "processing" && (
            <div className="relative">
              <svg className="w-12 h-12 transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  className="text-primary-200 dark:text-primary-800"
                />
                <motion.circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                  className="text-primary-600"
                  strokeDasharray={125.6}
                  initial={{ strokeDashoffset: 125.6 }}
                  animate={{ strokeDashoffset: 125.6 - (progress / 100) * 125.6 }}
                  transition={{ duration: 0.3 }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-primary-600">
                  {Math.round(progress)}%
                </span>
              </div>
            </div>
          )}
          {status === "completed" && (
            <div className="w-12 h-12 rounded-full bg-success-500 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          )}
          {status === "error" && (
            <div className="w-12 h-12 rounded-full bg-error-500 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1">
          <h3 className="font-semibold">
            {status === "processing" && "Processing your files..."}
            {status === "completed" && "Processing complete!"}
            {status === "error" && "Processing failed"}
          </h3>
          <p className="text-sm text-[var(--muted-foreground)]">
            {status === "processing" && (message || "Please wait while we process your PDF files.")}
            {status === "completed" && (message || "Your files are ready for download.")}
            {status === "error" && (error || "An error occurred while processing your files.")}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export { ProcessingStatus };
