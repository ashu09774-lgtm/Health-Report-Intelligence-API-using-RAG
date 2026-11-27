"use client";

import { useMemo, useSyncExternalStore } from "react";
import { FileX2, Upload, MessageSquareText } from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Button from "@/components/Button";
import Loading from "@/components/Loading";
import PatientInfoCard from "@/components/PatientInfoCard";
import SummaryCard from "@/components/SummaryCard";
import HealthStats from "@/components/HealthStats";
import AbnormalParameters from "@/components/AbnormalParameters";
import ParameterTable from "@/components/ParameterTable";

import type { HealthParameter, UploadResponse } from "@/types/report";
import { normalizeStatus } from "@/components/StatusBadge";

// Read localStorage the React-19 way (no setState-in-effect).
const noopSubscribe = () => () => {};

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export default function DashboardPage() {
  // `false` on the server / during hydration, `true` after mount.
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  const raw = useSyncExternalStore(
    subscribeStorage,
    () => localStorage.getItem("healthReport"),
    () => null
  );

  const report = useMemo<UploadResponse | null>(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UploadResponse;
    } catch {
      return null;
    }
  }, [raw]);

  // Derive the parameter lists and stats from the nested analysis object.
  const derived = useMemo(() => {
    const analysis = report?.parameters;
    const parameters: HealthParameter[] = analysis?.parameters ?? [];

    // Stats and abnormal detection only consider real clinical tests,
    // not non-diagnostic instrument readings (is_clinical === false).
    const clinical = parameters.filter((p) => p.is_clinical !== false);

    // Prefer the backend's abnormal list; otherwise compute from status.
    const abnormal =
      analysis?.abnormal_parameters && analysis.abnormal_parameters.length > 0
        ? analysis.abnormal_parameters
        : clinical.filter((p) => {
            const s = normalizeStatus(p.status);
            return s === "high" || s === "low" || s === "warning";
          });

    const normalCount = clinical.filter(
      (p) => normalizeStatus(p.status) === "normal"
    ).length;

    return {
      analysis,
      parameters,
      abnormal,
      total: clinical.length,
      normal: normalCount,
      abnormalCount: abnormal.length,
    };
  }, [report]);

  return (
    <>
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 py-10">
          {/* Loading state */}
          {!ready && (
            <div className="flex justify-center py-24">
              <Loading label="Loading your report…" />
            </div>
          )}

          {/* Empty state */}
          {ready && !report && (
            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <FileX2 className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-slate-900">
                No report found
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Upload a health report first to see your analysis dashboard.
              </p>
              <div className="mt-6 flex justify-center">
                <Button href="/upload">
                  <Upload className="h-5 w-5" />
                  Upload a Report
                </Button>
              </div>
            </div>
          )}

          {/* Dashboard content */}
          {ready && report && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">
                    Analysis Dashboard
                  </h1>
                  <p className="mt-1 text-slate-500">
                    AI-generated overview of your health report.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button href="/chat" variant="secondary">
                    <MessageSquareText className="h-5 w-5" />
                    Ask About Report
                  </Button>
                  <Button href="/upload" variant="outline">
                    <Upload className="h-5 w-5" />
                    New Upload
                  </Button>
                </div>
              </div>

              {/* Stats */}
              <HealthStats
                total={derived.total}
                normal={derived.normal}
                abnormal={derived.abnormalCount}
              />

              {/* Patient + Summary */}
              <div className="grid gap-6 lg:grid-cols-2">
                <PatientInfoCard
                  info={derived.analysis?.patient_info}
                  reportId={report.report_id}
                  filename={report.filename}
                />
                <SummaryCard
                  summary={derived.analysis?.ai_summary}
                  findings={report.health_summary ?? []}
                />
              </div>

              {/* Abnormal parameters */}
              <AbnormalParameters items={derived.abnormal} />

              {/* Full table */}
              <ParameterTable parameters={derived.parameters} />

              {/* Parsing error fallback */}
              {derived.analysis?.error && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
                  <p className="font-semibold">
                    The AI could not fully parse this report.
                  </p>
                  <p className="mt-1">
                    Some fields may be missing. Try re-uploading a clearer report.
                  </p>
                </div>
              )}

              <p className="pt-2 text-center text-xs text-slate-400">
                This analysis is AI-generated and for informational purposes
                only. Always consult a qualified healthcare professional.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
