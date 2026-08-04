"use client";

import { THEME_OPTIONS, useTheme } from "@/components/ThemeProvider";
import { Palette } from "lucide-react";

export function ThemeSelector({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <label className={`flex items-center gap-2 ${className}`}>
      <Palette className="size-4 shrink-0 opacity-70" aria-hidden />
      <span className="sr-only">Theme</span>
      <select
        className="select select-bordered select-sm w-full max-w-[11rem]"
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        aria-label="Choose app theme"
      >
        {THEME_OPTIONS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
    </label>
  );
}
