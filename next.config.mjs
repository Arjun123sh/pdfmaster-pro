/** @type {import('next').NextConfig} */
const nextConfig = {
    webpack: (config) => {
        // pdfjs-dist requires the canvas package for Node.js usage,
        // but we only use it in the browser where HTMLCanvasElement is available.
        config.resolve.alias.canvas = false;
        return config;
    },
};

export default nextConfig;
