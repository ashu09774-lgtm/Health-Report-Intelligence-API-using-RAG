import { Loader2 } from "lucide-react";

interface LoadingProps {
  label?: string;
  className?: string;
}

/** Small inline spinner with an optional label. */
export default function Loading({ label, className = "" }: LoadingProps) {
  return (
    <div className={`flex items-center gap-2 text-slate-500 ${className}`}>
      <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
