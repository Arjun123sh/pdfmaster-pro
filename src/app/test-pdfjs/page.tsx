"use client";

import { useEffect, useState } from "react";

export default function TestPage() {
    const [msg, setMsg] = useState("Loading...");

    useEffect(() => {
        (async () => {
            try {
                const { GlobalWorkerOptions } = await import("pdfjs-dist");
                console.log("pdfjs imported", typeof GlobalWorkerOptions);

                GlobalWorkerOptions.workerSrc = "dummy";
                setMsg("Success: " + typeof GlobalWorkerOptions);
            } catch (e: unknown) {
                const message = e instanceof Error ? e.message : String(e);
                setMsg("Error: " + message);
                console.error(e);
            }
        })();
    }, []);

    return <div>{msg}</div>;
}
