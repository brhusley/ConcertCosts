import {
  formatDate,
  formatMoney,
  formatNumber,
  getCostPerHour,
  getFunPointsPer100,
  getMainCostCategories,
  getTotalCost,
  type Concert,
} from "@/lib/concerts";
import { Calendar, MapPin, Star } from "lucide-react";

export function ConcertCard({ concert }: { concert: Concert }) {
  const total = getTotalCost(concert);
  const costPerHour = getCostPerHour(concert);
  const funPer100 = getFunPointsPer100(concert);
  const categories = getMainCostCategories(concert);

  return (
    <article className="card bg-base-100 shadow-md">
      <div className="card-body gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="card-title text-xl">{concert.concert_name}</h2>
            <p className="text-base-content/70">{concert.artist}</p>
          </div>
          <div className="badge badge-primary badge-lg gap-1">
            <Star className="size-3.5 fill-current" />
            {concert.fun_rating}/10
          </div>
        </div>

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
          <Stat label="Total cost" value={formatMoney(total)} />
          <Stat
            label="Cost per hour"
            value={costPerHour === null ? "—" : formatMoney(costPerHour)}
          />
          <Stat
            label="Fun pts / $100"
            value={funPer100 === null ? "—" : formatNumber(funPer100, 2)}
          />
          <Stat label="Hours" value={formatNumber(Number(concert.hours_at_event))} />
        </div>

        {categories.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide opacity-60 mb-2">
              Main cost categories
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <span key={cat.label} className="badge badge-outline">
                  {cat.label}: {formatMoney(cat.amount)}
                </span>
              ))}
            </div>
          </div>
        )}

        {concert.notes && (
          <div className="bg-base-200 rounded-box p-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide opacity-60 mb-1">
              Notes
            </p>
            <p className="whitespace-pre-wrap">{concert.notes}</p>
          </div>
        )}
      </div>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-box bg-base-200 p-3">
      <p className="text-xs opacity-60">{label}</p>
      <p className="font-semibold text-sm sm:text-base">{value}</p>
    </div>
  );
}
