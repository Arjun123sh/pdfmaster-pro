"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { FileUploader } from "@/components/tools/FileUploader";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { DownloadButton } from "@/components/tools/DownloadButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { PDFFile } from "@/types/pdf";
import { cn } from "@/lib/utils";
import { getIconByName } from "@/lib/utils/icons";
import { protectPDF } from "@/lib/pdf/core/protector";
import { getToolById } from "@/config/tools";
import { saveAs } from "file-saver";

export default function ProtectPage() {
  const tool = getToolById("protect")!;
  const [files, setFiles] = React.useState<PDFFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "processing" | "completed" | "error">("idle");
  const [progress, setProgress] = React.useState(0);
  const [resultBlob, setResultBlob] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [permissions, setPermissions] = React.useState({
    printing: true,
    copying: true,
    modifying: false,
  });

  const IconComponent = getIconByName(tool.icon);

  const handleFilesSelected = (newFiles: PDFFile[]) => {
    setFiles(newFiles.slice(0, 1));
    setStatus("idle");
    setResultBlob(null);
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    setFiles([]);
    setStatus("idle");
    setResultBlob(null);
    setPassword("");
    setConfirmPassword("");
  };

  const handleProtect = async () => {
    if (files.length === 0 || !password) return;
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setStatus("processing");
    setProgress(0);
    setError(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 15, 90));
      }, 150);

      const fileBuffer = await files[0].file.arrayBuffer();
      const protectedBytes = await protectPDF(fileBuffer, {
        userPassword: password,
        permissions: {
          printing: permissions.printing ? "highResolution" : "none",
          copying: permissions.copying,
          modifying: permissions.modifying,
        },
      });

      clearInterval(progressInterval);
      setProgress(100);

      const blob = new Blob([new Uint8Array(protectedBytes)], { type: "application/pdf" });
      setResultBlob(blob);
      setStatus("completed");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to protect PDF");
    }
  };

  const handleDownload = () => {
    if (resultBlob) {
      const originalName = files[0]?.name || "document";
      const newName = originalName.replace(".pdf", "_protected.pdf");
      saveAs(resultBlob, newName);
    }
  };

  const isValid = files.length > 0 && password.length >= 4 && password === confirmPassword;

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

            {files.length > 0 && status === "idle" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 space-y-6"
              >
                <div className="space-y-4">
                  <h3 className="font-semibold">Set Password</h3>
                  <Input
                    type="password"
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (min 4 characters)"
                    error={password.length > 0 && password.length < 4 ? "Password must be at least 4 characters" : undefined}
                  />
                  <Input
                    type="password"
                    label="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    error={confirmPassword.length > 0 && password !== confirmPassword ? "Passwords do not match" : undefined}
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Permissions</h3>
                  <div className="space-y-3">
                    <Switch
                      checked={permissions.printing}
                      onCheckedChange={(checked) => setPermissions((p) => ({ ...p, printing: checked }))}
                      label="Allow printing"
                    />
                    <Switch
                      checked={permissions.copying}
                      onCheckedChange={(checked) => setPermissions((p) => ({ ...p, copying: checked }))}
                      label="Allow copying text"
                    />
                    <Switch
                      checked={permissions.modifying}
                      onCheckedChange={(checked) => setPermissions((p) => ({ ...p, modifying: checked }))}
                      label="Allow modifying"
                    />
                  </div>
                </div>

                <Button size="lg" onClick={handleProtect} disabled={!isValid} className="w-full gap-2">
                  <Lock className="w-5 h-5" />
                  Protect PDF
                </Button>
              </motion.div>
            )}
          </>
        )}

        <ProcessingStatus status={status} progress={progress} error={error || undefined} />

        {status === "completed" && resultBlob && (
          <>
            <DownloadButton
              fileName={files[0]?.name.replace(".pdf", "_protected.pdf") || "protected.pdf"}
              fileSize={resultBlob.size}
              isReady={true}
              onDownload={handleDownload}
            />
            <div className="text-center">
              <Button variant="outline" onClick={handleClearAll}>
                Protect another PDF
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
