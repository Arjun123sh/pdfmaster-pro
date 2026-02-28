"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className, showText = true }) => {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <motion.div
        whileHover={{ rotate: 5 }}
        className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-lg"
      >
        <FileText className="w-5 h-5 text-white" />
      </motion.div>
      {showText && (
        <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
          PDFMaster
          <span className="text-foreground font-semibold"> Pro</span>
        </span>
      )}
    </Link>
  );
};

export { Logo };
