import { ListChecks, CircleCheck, TriangleAlert } from "lucide-react";

interface HealthStatsProps {
  total: number;
  normal: number;
  abnormal: number;
}

export default function HealthStats({
  total,
  normal,
  abnormal,
}: HealthStatsProps) {
  const stats = [
    {
      label: "Total Parameters",
      value: total,
      icon: ListChecks,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Normal",
      value: normal,
      icon: CircleCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Abnormal",
      value: abnormal,
      icon: TriangleAlert,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg"
        >
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color} transition-transform duration-300 ease-out group-hover:scale-110`}
          >
            <stat.icon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
