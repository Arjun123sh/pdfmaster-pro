import * as React from "react";
import { Metadata } from "next";

interface ToolsLayoutProps {
  children: React.ReactNode;
}

export const metadata: Metadata = {
  title: "PDF Tools",
  description: "All PDF tools to merge, split, compress, convert, and edit your PDF files",
};

export default function ToolsLayout({ children }: ToolsLayoutProps) {
  return <div className="min-h-screen gradient-mesh">{children}</div>;
}
