"use client";

import { useState } from "react";
import { CalendarDays, List } from "lucide-react";
import { ConcertCard } from "@/components/ConcertCard";
import { ConcertCalendar } from "@/components/ConcertCalendar";
import { EmptyState } from "@/components/EmptyState";
import { PageEnter, StaggerChildren } from "@/components/motion";
import type { Concert } from "@/lib/concerts";

type ViewMode = "list" | "calendar";

export function ConcertsView({ concerts }: { concerts: Concert[] }) {
  const [view, setView] = useState<ViewMode>("list");

  return (
    <PageEnter className="page-section">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title">My Concerts</h1>
          <p className="page-subtitle">
            Switch between a simple list and a month calendar.
          </p>
        </div>

        <div
          role="tablist"
          className="tabs tabs-box border border-base-300/40 bg-base-100"
          aria-label="Concert view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === "list"}
            className={`tab gap-1.5 ${view === "list" ? "tab-active" : ""}`}
            onClick={() => setView("list")}
          >
            <List className="size-4" />
            List
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "calendar"}
            className={`tab gap-1.5 ${view === "calendar" ? "tab-active" : ""}`}
            onClick={() => setView("calendar")}
          >
            <CalendarDays className="size-4" />
            Calendar
          </button>
        </div>
      </div>

      {concerts.length === 0 ? (
        <EmptyState />
      ) : view === "calendar" ? (
        <ConcertCalendar concerts={concerts} />
      ) : (
        <StaggerChildren className="grid grid-cols-1 gap-3">
          {concerts.map((concert) => (
            <ConcertCard key={concert.id} concert={concert} />
          ))}
        </StaggerChildren>
      )}
    </PageEnter>
  );
}
