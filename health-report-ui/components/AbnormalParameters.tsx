import { TriangleAlert, CircleCheck } from "lucide-react";
import type { HealthParameter } from "@/types/report";
import StatusBadge, { normalizeStatus } from "@/components/StatusBadge";

interface AbnormalParametersProps {
  items: HealthParameter[];
}

export default function AbnormalParameters({
  items,
}: AbnormalParametersProps) {
  const hasItems = items.length > 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <TriangleAlert className="h-5 w-5" />
        </span>
        <h3 className="font-semibold text-slate-900">Abnormal Parameters</h3>
      </div>

      {!hasItems ? (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CircleCheck className="h-5 w-5" />
          No abnormal parameters detected. All values are within range.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li
              key={`${item.parameter}-${i}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900">
                  {item.parameter}
                </p>
                <p className="text-sm text-slate-500">
                  {item.value ?? "—"}
                  {item.unit ? ` ${item.unit}` : ""}
                  {item.reference_range ? (
                    <span className="text-slate-400">
                      {" "}
                      · Ref: {item.reference_range}
                    </span>
                  ) : null}
                </p>
              </div>
              <StatusBadge status={normalizeStatus(item.status)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
