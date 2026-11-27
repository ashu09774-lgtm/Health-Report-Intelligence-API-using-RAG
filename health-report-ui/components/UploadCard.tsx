"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { uploadReport } from "@/services/api";
import { saveReport } from "@/lib/reportStorage";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/Button";

const ACCEPTED = [".pdf", ".txt"];

function isAccepted(file: File) {
  return ACCEPTED.some((ext) => file.name.toLowerCase().endsWith(ext));
}

export default function UploadCard() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function selectFile(picked: File | undefined) {
    setError(null);
    setSuccess(false);
    if (!picked) return;

    if (!isAccepted(picked)) {
      setError("Only PDF and TXT files are supported.");
      return;
    }
    setFile(picked);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    selectFile(e.dataTransfer.files?.[0]);
  }

  async function handleUpload() {
    if (!file) {
      setError("Please choose a file first.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const {
        data: { user },
      } = await createClient().auth.getUser();

      if (!user) {
        setError("Your session expired. Please sign in again.");
        return;
      }

      const result = await uploadReport(file);

      // Persist the full response for the dashboard + chat pages, tagged with
      // the owner so a different account won't see it.
      saveReport(result, user.id);

      setSuccess(true);

      // Give the success message a moment, then go to the dashboard.
      setTimeout(() => router.push("/dashboard"), 900);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-bold text-slate-900">Upload Health Report</h2>
      <p className="mt-1 text-sm text-slate-500">
        Upload a PDF or TXT lab report to get an instant AI analysis.
      </p>

      {/* Drag & drop area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        className={`mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          dragging
            ? "border-blue-500 bg-blue-50"
            : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
        }`}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-emerald-500 text-white shadow-sm">
          <UploadCloud className="h-7 w-7" />
        </span>
        <p className="mt-4 font-medium text-slate-700">
          Drag &amp; drop your report here
        </p>
        <p className="mt-1 text-sm text-slate-500">
          or click to browse — PDF or TXT
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={(e) => selectFile(e.target.files?.[0])}
        />
      </div>

      {/* Manual browse button (explicit "Choose File") */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          <FileText className="h-4 w-4" />
          Choose File
        </Button>

        {file && (
          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-sm text-slate-700">
            <FileText className="h-4 w-4 text-blue-600" />
            <span className="max-w-[220px] truncate">{file.name}</span>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setSuccess(false);
                setError(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="text-slate-400 hover:text-red-500"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </span>
        )}
      </div>

      {/* Messages */}
      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Report analyzed successfully! Redirecting to dashboard…</span>
        </div>
      )}

      {/* Upload button */}
      <Button
        onClick={handleUpload}
        disabled={loading || !file}
        size="lg"
        className="mt-6 w-full"
        type="button"
      >
        {loading ? "Analyzing report…" : "Upload & Analyze"}
      </Button>
    </div>
  );
}
