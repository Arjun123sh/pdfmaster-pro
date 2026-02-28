export const siteConfig = {
  name: "PDFMaster Pro",
  description: "Free online PDF tools to merge, split, compress, convert, rotate, unlock and watermark PDFs",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ogImage: "/og-image.png",
  links: {
    github: "https://github.com",
  },
  creator: "PDFMaster Pro",
};

export const seoConfig = {
  defaultTitle: "PDFMaster Pro - Free Online PDF Tools",
  titleTemplate: "%s | PDFMaster Pro",
  description: "Free online PDF tools to merge, split, compress, convert, rotate, unlock and watermark PDFs. No registration required.",
  keywords: [
    "PDF",
    "PDF tools",
    "merge PDF",
    "split PDF",
    "compress PDF",
    "convert PDF",
    "PDF to Word",
    "PDF editor",
    "online PDF",
    "free PDF tools",
  ],
};

export const limitsConfig = {
  guest: {
    dailyOperations: 3,
    maxFileSize: 20 * 1024 * 1024, // 20MB
    maxFiles: 5,
  },
  user: {
    dailyOperations: 50,
    maxFileSize: 50 * 1024 * 1024, // 50MB
    maxFiles: 20,
  },
  premium: {
    dailyOperations: -1, // unlimited
    maxFileSize: 100 * 1024 * 1024, // 100MB
    maxFiles: 50,
  },
};
