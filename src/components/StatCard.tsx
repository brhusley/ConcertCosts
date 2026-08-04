"use client";

import type { ReactNode } from "react";
import { FadeItem } from "@/components/motion";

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
    <FadeItem>
      <div className="app-card app-card-hover h-full">
        <div className="card-body p-4 gap-2">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide opacity-60">
              {label}
            </p>
            {icon && (
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                {icon}
              </span>
            )}
          </div>
          <p className="text-2xl font-bold leading-tight break-words tracking-tight">
            {value}
          </p>
          {hint && <p className="text-xs opacity-60">{hint}</p>}
        </div>
      </div>
    </FadeItem>
  );
}
