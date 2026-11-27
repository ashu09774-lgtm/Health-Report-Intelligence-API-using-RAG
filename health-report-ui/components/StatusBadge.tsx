import type { ReactNode } from "react";

/**
 * Normalise any backend status string into one of our known buckets.
 * high / low  -> red (abnormal)
 * warning     -> amber (borderline)
 * normal      -> green
 * anything else -> gray (unknown)
 */
export function normalizeStatus(
  status: string | undefined | null
): "normal" | "high" | "low" | "warning" | "unknown" {
  const s = (status ?? "").toString().trim().toLowerCase();
  if (s === "normal") return "normal";
  if (s === "high") return "high";
  if (s === "low") return "low";
  if (s === "warning" || s === "borderline") return "warning";
  return "unknown";
}

const styles: Record<string, string> = {
  normal: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  high: "bg-red-50 text-red-700 ring-red-200",
  low: "bg-red-50 text-red-700 ring-red-200",
  warning: "bg-amber-50 text-amber-700 ring-amber-200",
  unknown: "bg-slate-100 text-slate-600 ring-slate-200",
};

const labels: Record<string, string> = {
  normal: "Normal",
  high: "High",
  low: "Low",
  warning: "Warning",
  unknown: "Unknown",
};

interface StatusBadgeProps {
  status: string | undefined | null;
  children?: ReactNode;
}

export default function StatusBadge({ status, children }: StatusBadgeProps) {
  const key = normalizeStatus(status);

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${styles[key]}`}
    >
      {children ?? labels[key]}
    </span>
  );
}
