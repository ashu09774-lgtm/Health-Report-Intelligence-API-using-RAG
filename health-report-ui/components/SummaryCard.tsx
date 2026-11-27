import { Sparkles, ArrowRight } from "lucide-react";

interface SummaryCardProps {
  /** Free-text AI summary (backend `ai_summary`) — often empty. */
  summary?: string;
  /** Findings from the backend `health_summary`, e.g. "X is higher than normal". */
  findings?: string[];
}

export default function SummaryCard({ summary, findings = [] }: SummaryCardProps) {
  const text = summary?.trim();
  const points = findings.filter((f) => f && f.trim());

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Sparkles className="h-5 w-5" />
        </span>
        <h3 className="font-semibold text-slate-900">AI Summary</h3>
      </div>

      {text ? (
        // Prefer the model's free-text summary when it exists.
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
          {text}
        </p>
      ) : points.length > 0 ? (
        // Otherwise present the generated health findings as the summary.
        <div>
          <p className="mb-3 text-sm text-slate-600">
            The analysis flagged{" "}
            <span className="font-semibold text-slate-900">{points.length}</span>{" "}
            finding{points.length > 1 ? "s" : ""} that may need attention:
          </p>
          <ul className="space-y-2">
            {points.map((point, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-slate-600"
              >
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm italic text-slate-400">
          No abnormal findings — all values appear to be within range.
        </p>
      )}
    </div>
  );
}
