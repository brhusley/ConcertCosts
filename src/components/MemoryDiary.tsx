"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
  Upload,
} from "lucide-react";
import { Caveat, Libre_Baskerville } from "next/font/google";
import { formatDate, type Concert } from "@/lib/concerts";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const libre = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
});

const ROTATE_MS = 5500;

function memoryText(concert: Concert) {
  const note = concert.notes?.trim();
  if (note) return note;
  return "No memory written yet — tap Upload Memories to add a note.";
}

function polaroidGradient(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const hue = hash % 360;
  return {
    background: `linear-gradient(145deg,
      oklch(0.55 0.14 ${hue}) 0%,
      oklch(0.35 0.1 ${(hue + 40) % 360}) 55%,
      oklch(0.22 0.06 ${(hue + 80) % 360}) 100%)`,
  };
}

export function MemoryDiary({ concerts }: { concerts: Concert[] }) {
  const reduce = useReducedMotion();
  const memories = useMemo(() => {
    const withMemory = concerts.filter(
      (c) => c.notes?.trim() || c.photo_url,
    );
    const source = withMemory.length > 0 ? withMemory : concerts;
    return [...source].sort((a, b) =>
      b.concert_date.localeCompare(a.concert_date),
    );
  }, [concerts]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reduce || memories.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % memories.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [paused, reduce, memories.length]);

  if (memories.length === 0) {
    return (
      <aside className="app-card border-base-300/50 shadow-md">
        <div className="card-body items-center text-center gap-3 py-10">
          <BookOpen className="size-8 text-primary opacity-70" />
          <p className={`${libre.className} font-bold`}>No memories yet</p>
          <p className="text-sm opacity-70 max-w-xs">
            Add notes or photos to your concerts to fill this scrapbook.
          </p>
          <Link href="/memories" className="btn btn-primary btn-sm gap-1.5">
            <Upload className="size-3.5" />
            Upload Memories
          </Link>
        </div>
      </aside>
    );
  }

  const current = memories[index % memories.length];
  const location = `${current.venue} · ${current.city}, ${current.state}`;

  function go(delta: number) {
    setIndex((i) => (i + delta + memories.length) % memories.length);
  }

  return (
    <aside
      className="app-card h-full overflow-hidden border-base-300/50 shadow-md"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Concert memory diary"
    >
      <div className="card-body gap-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p
              className={`${libre.className} text-xs uppercase tracking-[0.18em] opacity-60`}
            >
              Memory diary
            </p>
            <h2
              className={`${libre.className} text-lg font-bold mt-1 flex items-center gap-2`}
            >
              <BookOpen className="size-4 text-primary shrink-0" />
              Concert scrapbook
            </h2>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href="/memories"
              className="btn btn-primary btn-xs gap-1"
              title="Upload memories"
            >
              <Upload className="size-3" />
              <span className="hidden sm:inline">Upload</span>
            </Link>
            <button
              type="button"
              className="btn btn-ghost btn-xs btn-square"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume rotation" : "Pause rotation"}
              title={paused ? "Resume" : "Pause"}
            >
              {paused ? (
                <Play className="size-3.5" />
              ) : (
                <Pause className="size-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="relative min-h-[28rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 flex flex-col gap-4"
            >
              <div className="mx-auto w-full max-w-[16rem] rotate-[-1.5deg] bg-base-100 p-2 pb-8 shadow-lg border border-base-300/60">
                <div
                  className="aspect-[4/3] w-full relative overflow-hidden flex items-center justify-center"
                  style={
                    current.photo_url
                      ? undefined
                      : polaroidGradient(current.id + current.concert_name)
                  }
                >
                  {current.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={current.photo_url}
                      alt=""
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_20%,white,transparent_55%)]" />
                      <div className="relative text-center text-white/95 px-3">
                        <p className={`${caveat.className} text-3xl leading-none`}>
                          {current.artist}
                        </p>
                        <p className="text-[10px] uppercase tracking-widest mt-2 opacity-80">
                          Live · {formatDate(current.concert_date)}
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <p
                  className={`${caveat.className} text-center text-base mt-3 text-base-content/80 px-1 truncate`}
                >
                  {current.concert_name}
                </p>
              </div>

              <div className="flex-1 rounded-box border border-base-300/50 bg-base-200/40 relative overflow-hidden">
                <div
                  className="absolute inset-0 opacity-[0.35] pointer-events-none"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(to bottom, transparent, transparent 27px, color-mix(in oklab, var(--color-base-content) 12%, transparent) 28px)",
                    backgroundPosition: "0 12px",
                  }}
                />
                <div className="absolute left-8 top-0 bottom-0 w-px bg-error/25 pointer-events-none" />

                <div className="relative p-4 pl-11 space-y-3">
                  <div>
                    <p
                      className={`${libre.className} text-base font-bold leading-snug`}
                    >
                      {current.concert_name}
                    </p>
                    <p className="text-xs opacity-70 inline-flex items-start gap-1 mt-1">
                      <MapPin className="size-3 mt-0.5 shrink-0" />
                      <span>{location}</span>
                    </p>
                    <p className="text-[11px] opacity-50 mt-1">
                      {formatDate(current.concert_date)}
                    </p>
                  </div>

                  <p
                    className={`${caveat.className} text-xl leading-relaxed text-base-content/90 line-clamp-5`}
                  >
                    {memoryText(current)}
                  </p>

                  <div className="flex flex-wrap gap-3 text-xs">
                    <Link
                      href={`/concerts/${current.id}`}
                      className="link link-hover opacity-70"
                    >
                      Open full memory →
                    </Link>
                    <Link href="/memories" className="link link-hover opacity-70">
                      Edit photos & notes →
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            className="btn btn-ghost btn-xs btn-square"
            onClick={() => go(-1)}
            aria-label="Previous memory"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="flex items-center gap-1.5 flex-wrap justify-center">
            {memories.map((m, i) => (
              <button
                key={m.id}
                type="button"
                aria-label={`Show memory ${i + 1}`}
                className={`size-2 rounded-full transition-all ${
                  i === index % memories.length
                    ? "bg-primary scale-125"
                    : "bg-base-content/25 hover:bg-base-content/40"
                }`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-xs btn-square"
            onClick={() => go(1)}
            aria-label="Next memory"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        <p className="text-[11px] text-center opacity-50">
          {index % memories.length + 1} of {memories.length} memories
          {paused ? " · paused" : ""}
        </p>
      </div>
    </aside>
  );
}
