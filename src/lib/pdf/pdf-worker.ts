/**
 * Shared pdfjs-dist initialization utility.
 * Ensures the worker is configured consistently across all files.
 */

let workerInitialized = false;

export async function initPdfWorker() {
    const { getDocument, GlobalWorkerOptions, version } = await import(
        "pdfjs-dist"
    );

    if (!workerInitialized) {
        GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.mjs`;
        workerInitialized = true;
    }

    return { getDocument, version };
}
