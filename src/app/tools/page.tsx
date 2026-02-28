"use client";

import * as React from "react";
import { ToolGrid } from "@/components/tools/ToolGrid";

export default function ToolsPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">All PDF Tools</h1>
        <p className="text-lg text-[var(--muted-foreground)]">
          Everything you need to work with PDF files in one place.
          Free, secure, and easy to use.
        </p>
      </div>
      <ToolGrid showPopular={false} showCategories={true} />
    </div>
  );
}
