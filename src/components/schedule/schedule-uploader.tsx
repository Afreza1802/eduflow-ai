"use client";

import * as React from "react";
import Link from "next/link";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Camera,
  FileImage,
  X,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatFileSize } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import { loadUserAIConfig } from "@/lib/user-storage";
import type { ScheduleExtractionResult } from "@/lib/types";
import type { ScheduleConflict } from "@/lib/ai/schedule-extractor";

interface ScheduleUploaderProps {
  onExtractionComplete: (
    result: ScheduleExtractionResult,
    conflicts: ScheduleConflict[]
  ) => void;
  className?: string;
}

type UploadState = "idle" | "preview" | "uploading" | "success" | "error";

export function ScheduleUploader({
  onExtractionComplete,
  className,
}: ScheduleUploaderProps) {
  const user = useAppStore((state) => state.user);
  const userId = user?.id ?? null;

  const [state, setState] = React.useState<UploadState>("idle");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState(0);
  const [hasAIConfig, setHasAIConfig] = React.useState<boolean>(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setHasAIConfig(Boolean(loadUserAIConfig(userId)));
    }, 0);
    return () => clearTimeout(timer);
  }, [userId]);

  const handleFileAccepted = React.useCallback((files: File[]) => {
    const file = files[0];
    if (!file) return;

    setSelectedFile(file);
    setErrorMessage(null);
    setState("preview");

    // Generate preview for images
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleFileAccepted,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/webp": [".webp"],
      "application/pdf": [".pdf"],
    },
    maxSize: 10 * 1024 * 1024,
    maxFiles: 1,
    onDropRejected: (rejections) => {
      const err = rejections[0]?.errors[0];
      if (err?.code === "file-too-large") {
        toast.error("Ukuran file melebihi batas 10 MB.");
      } else if (err?.code === "file-invalid-type") {
        toast.error("Format file tidak didukung. Gunakan JPG, PNG, WEBP, atau PDF.");
      } else {
        toast.error("File tidak valid.");
      }
    },
  });

  const handleExtract = async () => {
    if (!selectedFile) return;

    const aiConfig = loadUserAIConfig(userId);
    if (!aiConfig) {
      const msg =
        "API key AI Anda belum diatur. Silakan atur provider dan API key di halaman Pengaturan terlebih dahulu.";
      setErrorMessage(msg);
      setState("error");
      toast.error(msg);
      return;
    }

    setState("uploading");
    setProgress(0);
    setErrorMessage(null);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + Math.random() * 15, 90));
    }, 300);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("aiProvider", aiConfig.provider);
      formData.append("aiApiKey", aiConfig.apiKey);
      formData.append("aiModel", aiConfig.model);

      const res = await fetch("/api/schedule/extract", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);
      setProgress(100);

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengekstrak jadwal.");
      }

      setState("success");
      toast.success(
        `Berhasil mengekstrak ${data.extraction.courses.length} mata kuliah!`
      );
      onExtractionComplete(data.extraction, data.conflicts);
    } catch (err) {
      clearInterval(progressInterval);
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan.";
      setErrorMessage(msg);
      setState("error");
      toast.error(msg);
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(null);
    setProgress(0);
    setState("idle");
  };

  return (
    <div className={cn("w-full space-y-4", className)}>
      {!hasAIConfig && (
        <div className="flex flex-col gap-2 rounded-lg border border-warning/40 bg-warning-soft/40 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <p className="text-xs text-foreground">
              Ekstraksi jadwal otomatis membutuhkan API key AI pribadi Anda (Gemini, ChatGPT, atau Claude).
            </p>
          </div>
          <Button asChild variant="ai" size="sm" className="shrink-0">
            <Link href="/pengaturan#ai">Atur API Key</Link>
          </Button>
        </div>
      )}
      <AnimatePresence mode="wait">
        {state === "idle" && (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div
              {...getRootProps()}
              className={cn(
                "relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200",
                isDragActive
                  ? "border-primary bg-primary-soft/40"
                  : "border-border hover:border-primary/50 hover:bg-muted/40"
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-4">
                <div className="rounded-xl bg-primary-soft p-3.5 text-primary">
                  <Upload className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    {isDragActive
                      ? "Lepas file di sini..."
                      : "Unggah Gambar Jadwal KRS"}
                  </p>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    Seret & lepas, atau klik untuk memilih file
                  </p>
                  <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                    JPG, PNG, WEBP, atau PDF • Maks 10 MB
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm">
                    <FileImage className="h-4 w-4" />
                    Pilih File
                  </Button>
                  <Button type="button" variant="outline" size="sm" asChild>
                    <label className="cursor-pointer">
                      <Camera className="h-4 w-4" />
                      Kamera
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileAccepted([file]);
                        }}
                      />
                    </label>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {(state === "preview" || state === "uploading" || state === "error") &&
          selectedFile && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Card className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {/* Preview thumbnail */}
                    <div className="relative flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-100 sm:w-48 dark:bg-zinc-800">
                      {previewUrl ? (
                        <img
                          src={previewUrl}
                          alt="Preview jadwal"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-zinc-400">
                          <ImageIcon className="h-10 w-10" />
                          <span className="text-xs">PDF</span>
                        </div>
                      )}
                    </div>

                    {/* File info */}
                    <div className="flex flex-1 flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-zinc-900 dark:text-zinc-100">
                              {selectedFile.name}
                            </p>
                            <p className="text-sm text-zinc-500">
                              {formatFileSize(selectedFile.size)} •{" "}
                              {selectedFile.type.split("/")[1]?.toUpperCase()}
                            </p>
                          </div>
                          {state !== "uploading" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={handleReset}
                              className="h-8 w-8"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        {errorMessage && (
                          <div className="mt-2 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-400">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            {errorMessage}
                          </div>
                        )}
                      </div>

                      {/* Progress bar */}
                      {state === "uploading" && (
                        <div className="space-y-1">
                          <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                            <motion.div
                              className="h-full rounded-full bg-primary"
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                          <p className="text-xs text-zinc-500">
                            Mengekstrak jadwal dengan AI... {Math.round(progress)}%
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2">
                        {state === "error" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleExtract}
                          >
                            Coba Lagi
                          </Button>
                        )}
                        {(state === "preview" || state === "error") && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={handleExtract}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            Ekstrak Jadwal dengan AI
                          </Button>
                        )}
                        {state === "uploading" && (
                          <Button size="sm" disabled>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Memproses...
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

        {state === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-800 dark:bg-emerald-950/30">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <div className="flex-1">
                <p className="font-medium text-emerald-800 dark:text-emerald-300">
                  Jadwal berhasil diekstrak!
                </p>
                <p className="text-sm text-emerald-600 dark:text-emerald-400">
                  Periksa hasil ekstraksi di bawah dan konfirmasi data yang benar.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleReset}>
                Upload Lagi
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
