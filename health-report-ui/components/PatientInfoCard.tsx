import { User, Calendar, VenetianMask, Hash } from "lucide-react";
import type { PatientInfo } from "@/types/report";

interface PatientInfoCardProps {
  info?: PatientInfo;
  reportId?: string;
  filename?: string;
}

function value(v: unknown) {
  if (v === null || v === undefined || v === "") return "—";
  return String(v);
}

export default function PatientInfoCard({
  info,
  reportId,
  filename,
}: PatientInfoCardProps) {
  const rows = [
    { icon: User, label: "Name", value: value(info?.name) },
    { icon: Hash, label: "Age", value: value(info?.age) },
    { icon: VenetianMask, label: "Gender", value: value(info?.gender) },
    { icon: Calendar, label: "Report Date", value: value(info?.report_date) },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <User className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-semibold text-slate-900">Patient Information</h3>
          {filename && (
            <p className="max-w-[240px] truncate text-xs text-slate-400">
              {filename}
            </p>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <row.icon className="h-3.5 w-3.5" />
              {row.label}
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">{row.value}</dd>
          </div>
        ))}
      </dl>

      {reportId && (
        <p className="mt-5 truncate border-t border-slate-100 pt-3 text-xs text-slate-400">
          Report ID: {reportId}
        </p>
      )}
    </div>
  );
}
