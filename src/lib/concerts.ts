export type Concert = {
  id: string;
  user_id: string;
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: number;
  hours_at_event: number;
  ticket_cost: number;
  ticket_fees: number;
  parking_cost: number;
  food_drink_cost: number;
  merchandise_cost: number;
  lodging_cost: number;
  travel_cost: number;
  other_cost: number;
  fun_rating: number;
  notes: string | null;
  photo_url: string | null;
  created_at: string;
};

export type ConcertCosts = Pick<
  Concert,
  | "ticket_cost"
  | "ticket_fees"
  | "parking_cost"
  | "food_drink_cost"
  | "merchandise_cost"
  | "lodging_cost"
  | "travel_cost"
  | "other_cost"
>;

export const COST_FIELDS = [
  { key: "ticket_cost" as const, label: "Ticket cost" },
  { key: "ticket_fees" as const, label: "Ticket fees" },
  { key: "parking_cost" as const, label: "Parking cost" },
  { key: "food_drink_cost" as const, label: "Food and drink" },
  { key: "merchandise_cost" as const, label: "Merchandise" },
  { key: "lodging_cost" as const, label: "Hotel or lodging" },
  { key: "travel_cost" as const, label: "Travel or gas" },
  { key: "other_cost" as const, label: "Other cost" },
];

export function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function getTotalCost(concert: ConcertCosts): number {
  return COST_FIELDS.reduce((sum, field) => sum + toNumber(concert[field.key]), 0);
}

export function getCostPerHour(
  concert: ConcertCosts & { hours_at_event: number },
): number | null {
  const hours = toNumber(concert.hours_at_event);
  if (hours <= 0) return null;
  return getTotalCost(concert) / hours;
}

/** Fun Points per $100 = (fun rating / total cost) * 100 */
export function getFunPointsPer100(concert: ConcertCosts & { fun_rating: number }): number | null {
  const total = getTotalCost(concert);
  if (total <= 0) return null;
  return (toNumber(concert.fun_rating) / total) * 100;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, digits = 1): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function getCategoryTotals(concerts: Concert[]): { name: string; total: number }[] {
  return COST_FIELDS.map((field) => ({
    name: field.label,
    total: concerts.reduce((sum, c) => sum + toNumber(c[field.key]), 0),
  })).filter((row) => row.total > 0);
}

export function getMainCostCategories(concert: Concert, limit = 3): { label: string; amount: number }[] {
  return COST_FIELDS.map((field) => ({
    label: field.label,
    amount: toNumber(concert[field.key]),
  }))
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}
