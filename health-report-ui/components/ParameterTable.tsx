import { Table2, ChevronDown } from "lucide-react";
import type { HealthParameter } from "@/types/report";
import StatusBadge, { normalizeStatus } from "@/components/StatusBadge";

interface ParameterTableProps {
  parameters: HealthParameter[];
}

/** Left border color that echoes the row status. */
const rowAccent: Record<string, string> = {
  normal: "border-l-emerald-400",
  high: "border-l-red-400",
  low: "border-l-red-400",
  warning: "border-l-amber-400",
  unknown: "border-l-slate-200",
};

/** A parameter is clinical unless the backend explicitly marked it false. */
function isClinical(p: HealthParameter) {
  return p.is_clinical !== false;
}

/** The reference-range cell, with a "typical" tag when the AI estimated it. */
function RangeCell({ p }: { p: HealthParameter }) {
  if (!p.reference_range) return <span className="text-slate-400">—</span>;
  return (
    <span className="text-slate-500">
      {p.reference_range}
      {p.range_source === "estimated" && (
        <span
          title="Typical adult range inferred by AI — not printed on your report"
          className="ml-2 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-600"
        >
          typical
        </span>
      )}
    </span>
  );
}

function Row({ p }: { p: HealthParameter }) {
  const key = normalizeStatus(p.status);
  return (
    <tr
      className={`border-b border-l-4 border-slate-100 ${rowAccent[key]} transition-colors hover:bg-slate-50`}
    >
      <td className="px-3 py-3 font-medium text-slate-900">{p.parameter}</td>
      <td className="px-3 py-3 text-slate-700">{p.value ?? "—"}</td>
      <td className="px-3 py-3 text-slate-500">{p.unit ?? "—"}</td>
      <td className="px-3 py-3">
        <RangeCell p={p} />
      </td>
      <td className="px-3 py-3">
        <StatusBadge status={key} />
      </td>
    </tr>
  );
}

function TableHead() {
  return (
    <thead>
      <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
        <th className="px-3 py-3 font-semibold">Parameter</th>
        <th className="px-3 py-3 font-semibold">Value</th>
        <th className="px-3 py-3 font-semibold">Unit</th>
        <th className="px-3 py-3 font-semibold">Reference Range</th>
        <th className="px-3 py-3 font-semibold">Status</th>
      </tr>
    </thead>
  );
}

export default function ParameterTable({ parameters }: ParameterTableProps) {
  const clinical = parameters.filter(isClinical);
  const technical = parameters.filter((p) => !isClinical(p));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Table2 className="h-5 w-5" />
        </span>
        <h3 className="font-semibold text-slate-900">Complete Parameters</h3>
      </div>

      {clinical.length === 0 ? (
        <p className="text-sm italic text-slate-400">
          No clinical parameters were extracted from this report.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TableHead />
            <tbody>
              {clinical.map((p, i) => (
                <Row key={`${p.parameter}-${i}`} p={p} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Non-clinical / instrument rows, collapsed by default. */}
      {technical.length > 0 && (
        <details className="group mt-5 border-t border-slate-100 pt-4">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700">
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            Show {technical.length} technical / instrument reading
            {technical.length > 1 ? "s" : ""} (no clinical range)
          </summary>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <TableHead />
              <tbody>
                {technical.map((p, i) => (
                  <Row key={`${p.parameter}-tech-${i}`} p={p} />
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}
