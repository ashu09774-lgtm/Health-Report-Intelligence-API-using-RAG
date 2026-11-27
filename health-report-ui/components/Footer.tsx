import { Activity } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-slate-500 sm:flex-row">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-slate-700">
            Health Report Intelligence
          </span>
        </div>

        <p className="text-center sm:text-right">
          © 2026 HealthAI · For informational use only, not medical advice.
        </p>
      </div>
    </footer>
  );
}
