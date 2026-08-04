"use client";

import { THEMES, useTheme } from "@/components/ThemeProvider";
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
        {THEMES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
