"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { ToolConfig } from "@/types/pdf";

interface ToolCardProps {
  tool: ToolConfig;
  index?: number;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, index = 0 }) => {
  const IconComponent = getIconByName(tool.icon);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link href={`/tools/${tool.id}`}>
        <div className="tool-card group">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
                tool.color
              )}
            >
              <IconComponent className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary-600 transition-colors">
                {tool.name}
              </h3>
              <p className="text-sm text-[var(--muted-foreground)] line-clamp-2">
                {tool.description}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export { ToolCard };
