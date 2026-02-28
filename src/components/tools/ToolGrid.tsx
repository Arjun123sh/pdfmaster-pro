"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ToolCard } from "./ToolCard";
import { tools, toolCategories, getToolsByCategory, popularTools } from "@/config/tools";
import { cn } from "@/lib/utils";

interface ToolGridProps {
  showCategories?: boolean;
  showPopular?: boolean;
  category?: string;
}

const ToolGrid: React.FC<ToolGridProps> = ({
  showCategories = true,
  showPopular = true,
  category,
}) => {
  const [activeCategory, setActiveCategory] = React.useState<string | null>(category || null);

  const displayedTools = activeCategory
    ? getToolsByCategory(activeCategory as Parameters<typeof getToolsByCategory>[0])
    : tools;

  const popularToolsList = tools.filter((tool) => popularTools.includes(tool.id));

  return (
    <div className="space-y-12">
      {/* Popular Tools */}
      {showPopular && !activeCategory && (
        <section>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h2 className="text-2xl font-bold mb-2">Popular Tools</h2>
            <p className="text-[var(--muted-foreground)]">
              Most used PDF tools by our community
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularToolsList.map((tool, index) => (
              <ToolCard key={tool.id} tool={tool} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* Category Filter */}
      {showCategories && (
        <section>
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setActiveCategory(null)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-full transition-colors",
                !activeCategory
                  ? "bg-primary-600 text-white"
                  : "bg-[var(--muted)] text-[var(--muted-foreground)] hover:bg-primary-100 hover:text-primary-600 dark:hover:bg-primary-950"
              )}
            >
              All Tools
            </button>
            {toolCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "px-4 py-2 text-sm font-medium rounded-full transition-colors",
                  activeCategory === cat.id
                    ? "bg-primary-600 text-white"
                    : "bg-[var(--muted)] text-[var(--muted-foreground)] hover:bg-primary-100 hover:text-primary-600 dark:hover:bg-primary-950"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* All Tools Grid */}
      <section>
        {!showPopular && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h2 className="text-2xl font-bold mb-2">
              {activeCategory
                ? toolCategories.find((c) => c.id === activeCategory)?.name
                : "All PDF Tools"}
            </h2>
            <p className="text-[var(--muted-foreground)]">
              {activeCategory
                ? toolCategories.find((c) => c.id === activeCategory)?.description
                : "Everything you need to work with PDFs in one place"}
            </p>
          </motion.div>
        )}
        
        {showPopular && !activeCategory && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <h2 className="text-2xl font-bold mb-2">All PDF Tools</h2>
            <p className="text-[var(--muted-foreground)]">
              Everything you need to work with PDFs in one place
            </p>
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayedTools.map((tool, index) => (
            <ToolCard key={tool.id} tool={tool} index={index} />
          ))}
        </div>
      </section>
    </div>
  );
};

export { ToolGrid };
