"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Music2 } from "lucide-react";
import {
  formatDate,
  formatMoney,
  getTotalCost,
  type Concert,
} from "@/lib/concerts";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function startOfMonth(year: number, month: number) {
  return new Date(year, month, 1);
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseConcertDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function ConcertCalendar({ concerts }: { concerts: Concert[] }) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);

  const [cursor, setCursor] = useState(() => {
    if (concerts.length === 0) {
      return startOfMonth(today.getFullYear(), today.getMonth());
    }
    // Open on the most recent concert month so highlights are visible
    const newest = [...concerts].sort((a, b) =>
      b.concert_date.localeCompare(a.concert_date),
    )[0];
    const d = parseConcertDate(newest.concert_date);
    return startOfMonth(d.getFullYear(), d.getMonth());
  });
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const concertsByDate = useMemo(() => {
    const map = new Map<string, Concert[]>();
    for (const concert of concerts) {
      const key = concert.concert_date;
      const list = map.get(key) ?? [];
      list.push(concert);
      map.set(key, list);
    }
    return map;
  }, [concerts]);

  const cells = useMemo(() => {
    const first = startOfMonth(year, month);
    const leading = first.getDay();
    const totalDays = daysInMonth(year, month);
    const rows: Array<{
      key: string;
      day: number | null;
      dateKey: string | null;
      isToday: boolean;
      concerts: Concert[];
    }> = [];

    for (let i = 0; i < leading; i++) {
      rows.push({
        key: `pad-${i}`,
        day: null,
        dateKey: null,
        isToday: false,
        concerts: [],
      });
    }

    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, month, day);
      const dateKey = toDateKey(date);
      rows.push({
        key: dateKey,
        day,
        dateKey,
        isToday: dateKey === todayKey,
        concerts: concertsByDate.get(dateKey) ?? [],
      });
    }

    while (rows.length % 7 !== 0) {
      rows.push({
        key: `trail-${rows.length}`,
        day: null,
        dateKey: null,
        isToday: false,
        concerts: [],
      });
    }

    return rows;
  }, [year, month, concertsByDate, todayKey]);

  const monthLabel = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const selectedConcerts =
    selectedKey != null ? (concertsByDate.get(selectedKey) ?? []) : [];

  function goPrev() {
    setCursor(startOfMonth(year, month - 1));
    setSelectedKey(null);
  }

  function goNext() {
    setCursor(startOfMonth(year, month + 1));
    setSelectedKey(null);
  }

  function goToday() {
    setCursor(startOfMonth(today.getFullYear(), today.getMonth()));
    setSelectedKey(toDateKey(today));
  }

  const monthsWithConcerts = useMemo(() => {
    const set = new Set<string>();
    for (const c of concerts) {
      const d = parseConcertDate(c.concert_date);
      set.add(`${d.getFullYear()}-${d.getMonth()}`);
    }
    return set;
  }, [concerts]);

  const hasAnyInView = cells.some((c) => c.concerts.length > 0);

  return (
    <section className="app-card">
      <div className="card-body gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="card-title text-lg flex items-center gap-2">
              <Music2 className="size-5 text-primary" />
              Concert calendar
            </h2>
            <p className="text-sm opacity-70">
              Browse months and open any show on a highlighted day.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={goToday}
            >
              Today
            </button>
            <div className="join">
              <button
                type="button"
                className="btn btn-sm join-item"
                onClick={goPrev}
                aria-label="Previous month"
              >
                <ChevronLeft className="size-4" />
              </button>
              <div className="btn btn-sm join-item no-animation pointer-events-none min-w-[9.5rem]">
                {monthLabel}
              </div>
              <button
                type="button"
                className="btn btn-sm join-item"
                onClick={goNext}
                aria-label="Next month"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-semibold opacity-60">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {cells.map((cell) => {
            if (cell.day == null || cell.dateKey == null) {
              return <div key={cell.key} className="aspect-square" />;
            }

            const hasConcert = cell.concerts.length > 0;
            const isSelected = selectedKey === cell.dateKey;
            const single = cell.concerts.length === 1 ? cell.concerts[0] : null;

            const className = [
              "aspect-square rounded-box border text-sm sm:text-base transition-all relative flex flex-col items-center justify-center gap-0.5",
              cell.isToday ? "border-primary" : "border-base-300/40",
              hasConcert
                ? "bg-primary/15 font-semibold text-primary hover:bg-primary/25 cursor-pointer"
                : "bg-base-200/40 opacity-70 cursor-default",
              isSelected ? "ring-2 ring-primary ring-offset-1 ring-offset-base-100" : "",
            ].join(" ");

            const inner = (
              <>
                <span>{cell.day}</span>
                {hasConcert && (
                  <span className="flex gap-0.5">
                    {cell.concerts.slice(0, 3).map((c) => (
                      <span
                        key={c.id}
                        className="size-1.5 rounded-full bg-primary"
                      />
                    ))}
                  </span>
                )}
              </>
            );

            if (single) {
              return (
                <Link
                  key={cell.key}
                  href={`/concerts/${single.id}`}
                  className={className}
                  title={`${single.concert_name} — ${single.artist}`}
                  onClick={() => setSelectedKey(cell.dateKey)}
                >
                  {inner}
                </Link>
              );
            }

            return (
              <button
                key={cell.key}
                type="button"
                className={className}
                disabled={!hasConcert}
                onClick={() => setSelectedKey(cell.dateKey)}
                aria-label={
                  hasConcert
                    ? `${cell.concerts.length} concerts on day ${cell.day}`
                    : `Day ${cell.day}`
                }
              >
                {inner}
              </button>
            );
          })}
        </div>

        {!hasAnyInView && (
          <p className="text-sm opacity-60 text-center">
            No concerts in {monthLabel}.
            {monthsWithConcerts.size > 0
              ? " Try another month with the arrows."
              : ""}
          </p>
        )}

        {selectedConcerts.length > 1 && (
          <div className="rounded-box border border-base-300/40 bg-base-200/50 p-3 space-y-2">
            <p className="text-sm font-semibold">
              {selectedConcerts.length} concerts on{" "}
              {formatDate(selectedKey!)}
            </p>
            <ul className="space-y-2">
              {selectedConcerts.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/concerts/${c.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-box bg-base-100 px-3 py-2 hover:bg-base-100/80 border border-base-300/30 transition-colors"
                  >
                    <span>
                      <span className="font-medium">{c.concert_name}</span>
                      <span className="opacity-70 text-sm"> · {c.artist}</span>
                    </span>
                    <span className="text-sm font-semibold text-primary">
                      {formatMoney(getTotalCost(c))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
