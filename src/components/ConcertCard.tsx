"use client";

import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { FadeItem } from "@/components/motion";
import type { Concert } from "@/lib/concerts";

export function ConcertCard({ concert }: { concert: Concert }) {
  const location = `${concert.venue}, ${concert.city}, ${concert.state}`;

  return (
    <FadeItem>
      <Link
        href={`/concerts/${concert.id}`}
        className="app-card app-card-hover block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="card-body flex-row items-center justify-between gap-3 py-4">
          <div className="min-w-0">
            <h2 className="font-semibold text-base sm:text-lg tracking-tight truncate">
              {concert.concert_name}
            </h2>
            <p className="text-sm text-base-content/70 inline-flex items-center gap-1.5 mt-0.5 min-w-0">
              <MapPin className="size-3.5 shrink-0 opacity-70" />
              <span className="truncate">{location}</span>
            </p>
          </div>
          <ChevronRight
            className="size-5 shrink-0 text-base-content/40"
            aria-hidden
          />
        </div>
      </Link>
    </FadeItem>
  );
}
