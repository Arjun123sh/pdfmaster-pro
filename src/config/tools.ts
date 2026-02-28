import { ToolConfig, ToolCategory } from "@/types/pdf";

export const toolCategories: { id: ToolCategory; name: string; description: string }[] = [
  {
    id: "organize",
    name: "Organize",
    description: "Merge, split, and organize your PDF files",
  },
  {
    id: "optimize",
    name: "Optimize",
    description: "Compress and optimize PDF files",
  },
  {
    id: "convert-from-pdf",
    name: "Convert from PDF",
    description: "Convert PDF to other formats",
  },
  {
    id: "convert-to-pdf",
    name: "Convert to PDF",
    description: "Convert other formats to PDF",
  },
  {
    id: "edit",
    name: "Edit PDF",
    description: "Add page numbers, watermarks and more",
  },
  {
    id: "security",
    name: "PDF Security",
    description: "Protect or unlock your PDF files",
  },
];

export const tools: ToolConfig[] = [
  // Organize
  {
    id: "merge",
    name: "Merge PDF",
    description: "Combine multiple PDF files into one document",
    icon: "Layers",
    color: "bg-blue-500",
    category: "organize",
    acceptMultiple: true,
    acceptedFormats: [".pdf"],
    maxFiles: 20,
  },
  {
    id: "split",
    name: "Split PDF",
    description: "Separate one PDF into multiple documents",
    icon: "Scissors",
    color: "bg-orange-500",
    category: "organize",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "extract-pages",
    name: "Extract Pages",
    description: "Extract specific pages from your PDF",
    icon: "FileOutput",
    color: "bg-teal-500",
    category: "organize",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "organize",
    name: "Organize PDF",
    description: "Reorder, rotate, and delete PDF pages",
    icon: "LayoutGrid",
    color: "bg-indigo-500",
    category: "organize",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "rotate",
    name: "Rotate PDF",
    description: "Rotate your PDF pages with ease",
    icon: "RotateCw",
    color: "bg-cyan-500",
    category: "organize",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },

  // Optimize
  {
    id: "compress",
    name: "Compress PDF",
    description: "Reduce file size while maintaining quality",
    icon: "Minimize2",
    color: "bg-green-500",
    category: "optimize",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
    maxFileSize: 100 * 1024 * 1024, // 100MB
  },
  {
    id: "repair",
    name: "Repair PDF",
    description: "Repair damaged or corrupted PDF files",
    icon: "Wrench",
    color: "bg-amber-500",
    category: "optimize",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },

  // Convert from PDF
  {
    id: "pdf-to-word",
    name: "PDF to Word",
    description: "Convert PDF documents to editable Word files",
    icon: "FileText",
    color: "bg-blue-600",
    category: "convert-from-pdf",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "pdf-to-excel",
    name: "PDF to Excel",
    description: "Convert PDF tables to Excel spreadsheets",
    icon: "Table",
    color: "bg-green-600",
    category: "convert-from-pdf",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "pdf-to-ppt",
    name: "PDF to PowerPoint",
    description: "Convert PDF to PowerPoint presentations",
    icon: "Presentation",
    color: "bg-red-500",
    category: "convert-from-pdf",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "pdf-to-jpg",
    name: "PDF to JPG",
    description: "Convert PDF pages to JPG images",
    icon: "Image",
    color: "bg-yellow-500",
    category: "convert-from-pdf",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "pdf-to-png",
    name: "PDF to PNG",
    description: "Convert PDF pages to PNG images",
    icon: "ImagePlus",
    color: "bg-pink-500",
    category: "convert-from-pdf",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },

  // Convert to PDF
  {
    id: "word-to-pdf",
    name: "Word to PDF",
    description: "Convert Word documents to PDF format",
    icon: "FileType",
    color: "bg-blue-700",
    category: "convert-to-pdf",
    acceptMultiple: false,
    acceptedFormats: [".doc", ".docx"],
  },
  {
    id: "excel-to-pdf",
    name: "Excel to PDF",
    description: "Convert Excel spreadsheets to PDF",
    icon: "Sheet",
    color: "bg-green-700",
    category: "convert-to-pdf",
    acceptMultiple: false,
    acceptedFormats: [".xls", ".xlsx"],
  },
  {
    id: "images-to-pdf",
    name: "Images to PDF",
    description: "Convert images to PDF document",
    icon: "Images",
    color: "bg-purple-500",
    category: "convert-to-pdf",
    acceptMultiple: true,
    acceptedFormats: [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"],
    maxFiles: 50,
  },

  // Edit
  {
    id: "add-page-numbers",
    name: "Add Page Numbers",
    description: "Insert page numbers into your PDF",
    icon: "Hash",
    color: "bg-slate-500",
    category: "edit",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "add-watermark",
    name: "Add Watermark",
    description: "Add text or image watermarks to PDF",
    icon: "Droplets",
    color: "bg-sky-500",
    category: "edit",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },

  // Security
  {
    id: "protect",
    name: "Protect PDF",
    description: "Add password protection to your PDF",
    icon: "Lock",
    color: "bg-red-600",
    category: "security",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
  {
    id: "unlock",
    name: "Unlock PDF",
    description: "Remove password from protected PDF",
    icon: "Unlock",
    color: "bg-emerald-500",
    category: "security",
    acceptMultiple: false,
    acceptedFormats: [".pdf"],
  },
];

export const getToolById = (id: string): ToolConfig | undefined => {
  return tools.find((tool) => tool.id === id);
};

export const getToolsByCategory = (category: ToolCategory): ToolConfig[] => {
  return tools.filter((tool) => tool.category === category);
};

export const popularTools = ["merge", "compress", "split", "pdf-to-word", "images-to-pdf", "protect"];
