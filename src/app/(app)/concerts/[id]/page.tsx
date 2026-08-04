import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, Star } from "lucide-react";
import { ConcertDetailActions } from "@/components/ConcertDetailActions";
import { PageEnter } from "@/components/motion";
import {
  formatDate,
  formatMoney,
  formatNumber,
  getCostPerHour,
  getFunPointsPer100,
  getMainCostCategories,
  getTotalCost,
  COST_FIELDS,
  toNumber,
  type Concert,
} from "@/lib/concerts";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ConcertDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const concert = data as Concert;
  const total = getTotalCost(concert);
  const costPerHour = getCostPerHour(concert);
  const funPer100 = getFunPointsPer100(concert);
  const categories = getMainCostCategories(concert, 8);

  return (
    <PageEnter className="page-section max-w-3xl">
      <div className="text-sm">
        <Link href="/dashboard" className="link link-hover opacity-70">
          ← Back to Dashboard
        </Link>
        <span className="opacity-40 mx-2">·</span>
        <Link href="/concerts" className="link link-hover opacity-70">
          My Concerts
        </Link>
        <span className="opacity-40 mx-2">·</span>
        <Link href="/memories" className="link link-hover opacity-70">
          Upload Memories
        </Link>
      </div>

      <article className="app-card">
        <div className="card-body gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {concert.concert_name}
              </h1>
              <p className="text-lg text-base-content/70 mt-1">{concert.artist}</p>
            </div>
            <div className="badge badge-primary badge-lg gap-1">
              <Star className="size-3.5 fill-current" />
              {concert.fun_rating}/10 fun
            </div>
          </div>

          {concert.photo_url && (
            <div className="rounded-box overflow-hidden border border-base-300/40 max-h-72">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={concert.photo_url}
                alt={`${concert.concert_name} memory`}
                className="w-full max-h-72 object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-4 text-sm text-base-content/70">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" />
              {concert.venue} · {concert.city}, {concert.state}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4" />
              {formatDate(concert.concert_date)}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Metric label="Total cost" value={formatMoney(total)} />
            <Metric
              label="Cost per hour"
              value={costPerHour === null ? "—" : formatMoney(costPerHour)}
            />
            <Metric
              label="Fun pts / $100"
              value={funPer100 === null ? "—" : formatNumber(funPer100, 2)}
            />
            <Metric
              label="Hours at event"
              value={formatNumber(toNumber(concert.hours_at_event))}
            />
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide opacity-60 mb-2">
              Cost breakdown
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {COST_FIELDS.map((field) => {
                const amount = toNumber(concert[field.key]);
                return (
                  <div
                    key={field.key}
                    className="flex justify-between rounded-box bg-base-200/70 px-3 py-2 text-sm"
                  >
                    <span>{field.label}</span>
                    <span className="font-medium">{formatMoney(amount)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-box bg-base-200/70 p-3">
              <p className="opacity-60 text-xs uppercase tracking-wide">
                Distance from home
              </p>
              <p className="font-semibold">
                {formatNumber(toNumber(concert.distance_from_home))} miles
              </p>
            </div>
            {categories.length > 0 && (
              <div className="rounded-box bg-base-200/70 p-3 col-span-2 sm:col-span-1">
                <p className="opacity-60 text-xs uppercase tracking-wide mb-1">
                  Top costs
                </p>
                <div className="flex flex-wrap gap-1">
                  {categories.slice(0, 3).map((cat) => (
                    <span key={cat.label} className="badge badge-outline badge-sm">
                      {cat.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {concert.notes && (
            <div className="rounded-box bg-base-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-60 mb-1">
                Notes
              </p>
              <p className="whitespace-pre-wrap text-sm">{concert.notes}</p>
            </div>
          )}

          <ConcertDetailActions
            concertId={concert.id}
            concertName={concert.concert_name}
          />
        </div>
      </article>
    </PageEnter>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-box bg-base-200/80 p-3 border border-base-300/30">
      <p className="text-xs opacity-60">{label}</p>
      <p className="font-semibold tracking-tight">{value}</p>
    </div>
  );
}
