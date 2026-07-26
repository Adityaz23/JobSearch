"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadResume } from "@/lib/actions/resume";
import { useRouter } from "next/navigation";

interface OnboardingDialogProps {
  open: boolean;
  onClose: () => void;
}

export function OnboardingDialog({ open, onClose }: OnboardingDialogProps) {
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleUpload = useCallback(
    async (file: File) => {
      setError(null);

      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be under 10MB");
        return;
      }

      const ext = file.name.split(".").pop()?.toLowerCase();
      if (!ext || !["pdf", "docx", "doc"].includes(ext)) {
        setError("Please upload a PDF or DOCX file");
        return;
      }

      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const result = await uploadResume(formData);
        if (result.error) {
          setError(result.error);
        } else {
          setUploaded(true);
          setTimeout(() => {
            onClose();
            router.push("/dashboard/profile");
          }, 800);
        }
      } catch {
        setError("Upload failed. Please try again.");
      } finally {
        setUploading(false);
      }
    },
    [router, onClose]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleUpload(file);
    },
    [handleUpload]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleUpload(file);
    },
    [handleUpload]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-lg rounded-xl border bg-card shadow-2xl">
        <div className="px-8 pb-6 pt-8 text-center">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-primary/10">
            {uploaded ? (
              <Check className="size-8 text-primary" />
            ) : (
              <FileText className="size-8 text-primary" />
            )}
          </div>
          <h2 className="text-xl font-semibold tracking-tight">
            {uploaded ? "Resume Uploaded!" : "Welcome! Let's Get Started"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {uploaded
              ? "Redirecting to your profile..."
              : "Upload your resume to get started. We'll automatically extract and fill in your profile information."}
          </p>
        </div>

        {!uploaded && (
          <>
            <div className="px-8 pb-6">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() =>
                  document.getElementById("resume-upload-input")?.click()
                }
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 transition-colors ${
                  dragOver
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/30"
                }`}
              >
                <Upload
                  className={`mb-3 size-8 ${
                    dragOver ? "text-primary" : "text-muted-foreground"
                  }`}
                />
                <p className="text-sm font-medium">
                  {dragOver
                    ? "Drop your resume here"
                    : "Click to upload or drag and drop"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  PDF or DOCX &middot; Max 10MB
                </p>
                <input
                  id="resume-upload-input"
                  type="file"
                  accept=".pdf,.docx,.doc"
                  className="hidden"
                  onChange={handleFileSelect}
                  disabled={uploading}
                />
              </div>
            </div>

            {uploading && (
              <div className="flex items-center justify-center gap-2 border-t px-8 py-4 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Uploading and parsing resume with AI...
              </div>
            )}

            {error && (
              <div className="border-t px-8 py-4">
                <p className="text-center text-sm text-destructive">{error}</p>
              </div>
            )}
          </>
        )}

        {uploaded && (
          <div className="flex justify-center border-t px-8 py-6">
            <Loader2 className="size-5 animate-spin text-primary" />
          </div>
        )}
      </div>
    </div>
  );
}
