import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="card bg-base-100 shadow-md">
      <div className="card-body p-4 gap-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide opacity-60">
            {label}
          </p>
          {icon}
        </div>
        <p className="text-xl font-bold leading-tight break-words">{value}</p>
        {hint && <p className="text-xs opacity-60">{hint}</p>}
      </div>
    </div>
  );
}
