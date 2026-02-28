"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { LayoutGrid, GripVertical, Trash2, Copy, Plus } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { organizePDF } from "@/lib/pdf/core/organizer";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface SortablePageProps {
  id: number;
  pageNumber: number;
  onDelete: (id: number) => void;
  onDuplicate: (id: number) => void;
}

function SortablePage({ id, pageNumber, onDelete, onDuplicate }: SortablePageProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative group aspect-[3/4] bg-[var(--muted)] rounded-lg border-2 border-[var(--border)] overflow-hidden"
    >
      <div
        {...attributes}
        {...listeners}
        className="absolute top-2 left-2 z-10 p-1 rounded bg-[var(--background)]/80 cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-4 h-4 text-[var(--muted-foreground)]" />
      </div>
      <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onDuplicate(id)}
          className="p-1 rounded bg-[var(--background)]/80 hover:bg-primary-100 dark:hover:bg-primary-900"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(id)}
          className="p-1 rounded bg-[var(--background)]/80 hover:bg-error-100 dark:hover:bg-error-900"
        >
          <Trash2 className="w-4 h-4 text-error-600" />
        </button>
      </div>
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-sm font-medium">
        Page {pageNumber}
      </div>
      <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-[var(--muted-foreground)] opacity-20">
        {pageNumber}
      </div>
    </div>
  );
}

export default function OrganizePage() {
  const tool = getToolById("organize")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pages, setPages] = React.useState<number[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const IconComponent = getIconByName(tool.icon);

  const handleFilesSelected = async (newFiles: PDFFile[]) => {
    if (newFiles.length > 0) {
      setFiles(newFiles.slice(0, 1));
      setStatus("idle");
      setResultBlob(null);

      // Get total pages
      const arrayBuffer = await newFiles[0].file.arrayBuffer();
      const { initPdfWorker } = await import("@/lib/pdf/pdf-worker");
      const { getDocument } = await initPdfWorker();
      const pdf = await getDocument({ data: arrayBuffer }).promise;
      const pageCount = pdf.numPages;
      setPages(Array.from({ length: pageCount }, (_, i) => i + 1));
    }
  };

  const handleRemoveFile = () => {
    setFiles([]);
    setPages([]);
    setStatus("idle");
    setResultBlob(null);
  };

  const handleClearAll = () => {
    setFiles([]);
    setPages([]);
    setStatus("idle");
    setResultBlob(null);
  };

  const handleDeletePage = (id: number) => {
    setPages((prev) => prev.filter((p) => p !== id));
  };

  const handleDuplicatePage = (id: number) => {
    const index = pages.indexOf(id);
    const newPages = [...pages];
    newPages.splice(index + 1, 0, id);
    setPages(newPages);
  };

  const handleAddPage = () => {
    if (pages.length > 0) {
      const lastPage = pages[pages.length - 1];
      setPages([...pages, lastPage]);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setPages((items) => {
        const oldIndex = items.indexOf(active.id as number);
        const newIndex = items.indexOf(over.id as number);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleOrganize = async () => {
    if (files.length === 0 || pages.length === 0) return;

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      const fileBuffer = await files[0].file.arrayBuffer();
      const organizedBytes = await organizePDF(fileBuffer, pages);

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(organizedBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to organize PDF");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_organized.pdf");
      saveAs(resultBlob, newName);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto text-center mb-12"
      >
        <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6", tool.color)}>
          <IconComponent className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{tool.name}</h1>
        <p className="text-lg text-[var(--muted-foreground)]">{tool.description}</p>
      </motion.div>

      <div className="max-w-4xl mx-auto space-y-6">
        {status !== "completed" && (
          <>
            <FileUploader
              files={files}
              onFilesSelected={handleFilesSelected}
              onRemoveFile={handleRemoveFile}
              onClearAll={handleClearAll}
              accept={{ "application/pdf": [".pdf"] }}
              multiple={false}
              maxFiles={1}
            />

            {files.length > 0 && pages.length > 0 && status === "idle" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">
                    Reorder Pages ({pages.length} pages)
                  </h3>
                  <Button variant="outline" size="sm" onClick={handleAddPage} className="gap-1">
                    <Plus className="w-4 h-4" />
                    Add Page
                  </Button>
                </div>

                <p className="text-sm text-[var(--muted-foreground)]">
                  Drag and drop pages to reorder. Use buttons to delete or duplicate pages.
                </p>

                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext items={pages} strategy={rectSortingStrategy}>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {pages.map((pageNumber) => (
                        <SortablePage
                          key={pageNumber}
                          id={pageNumber}
                          pageNumber={pageNumber}
                          onDelete={handleDeletePage}
                          onDuplicate={handleDuplicatePage}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>

                <Button size="lg" onClick={handleOrganize} className="w-full gap-2">
                  <LayoutGrid className="w-5 h-5" />
                  Apply Changes
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_organized.pdf") || "organized.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Organize another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
