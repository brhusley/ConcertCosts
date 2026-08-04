import {
  formatMoney,
  formatNumber,
  getCostPerHour,
  getFunPointsPer100,
  getTotalCost,
  type Concert,
} from "@/lib/concerts";
import { StatCard } from "@/components/StatCard";
import { DashboardCharts } from "@/components/DashboardCharts";
import { EmptyState } from "@/components/EmptyState";
import {
  DollarSign,
  Hash,
  Sparkles,
  Star,
  Timer,
  TrendingUp,
  Trophy,
  Flame,
} from "lucide-react";

export function DashboardView({ concerts }: { concerts: Concert[] }) {
  if (concerts.length === 0) {
    return (
      <div className="space-y-4">
        <Header />
        <EmptyState />
      </div>
    );
  }

  const totals = concerts.map((c) => ({ concert: c, total: getTotalCost(c) }));
  const totalSpent = totals.reduce((sum, row) => sum + row.total, 0);
  const avgCost = totalSpent / concerts.length;
  const avgFun =
    concerts.reduce((sum, c) => sum + Number(c.fun_rating), 0) / concerts.length;

  const costPerHours = concerts
    .map((c) => getCostPerHour(c))
    .filter((v): v is number => v !== null);
  const avgCostPerHour =
    costPerHours.length > 0
      ? costPerHours.reduce((a, b) => a + b, 0) / costPerHours.length
      : null;

  const withFunValue = concerts
    .map((c) => ({ concert: c, funPer100: getFunPointsPer100(c) }))
    .filter((row): row is { concert: Concert; funPer100: number } => row.funPer100 !== null);

  const bestValue =
    withFunValue.length > 0
      ? withFunValue.reduce((best, row) =>
          row.funPer100 > best.funPer100 ? row : best,
        )
      : null;

  const mostExpensive = totals.reduce((best, row) =>
    row.total > best.total ? row : best,
  );

  const highestFun = concerts.reduce((best, c) =>
    Number(c.fun_rating) > Number(best.fun_rating) ? c : best,
  );

  return (
    <div className="space-y-6">
      <Header />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total concerts"
          value={String(concerts.length)}
          icon={<Hash className="size-4 text-primary" />}
        />
        <StatCard
          label="Total amount spent"
          value={formatMoney(totalSpent)}
          icon={<DollarSign className="size-4 text-primary" />}
        />
        <StatCard
          label="Average cost per concert"
          value={formatMoney(avgCost)}
          icon={<TrendingUp className="size-4 text-primary" />}
        />
        <StatCard
          label="Average fun rating"
          value={`${formatNumber(avgFun, 1)} / 10`}
          icon={<Star className="size-4 text-primary" />}
        />
        <StatCard
          label="Average cost per hour"
          value={
            avgCostPerHour === null ? "—" : formatMoney(avgCostPerHour)
          }
          icon={<Timer className="size-4 text-primary" />}
        />
        <StatCard
          label="Best value concert"
          value={bestValue?.concert.concert_name ?? "—"}
          hint={
            bestValue
              ? `${formatNumber(bestValue.funPer100, 2)} Fun Points per $100`
              : undefined
          }
          icon={<Trophy className="size-4 text-primary" />}
        />
        <StatCard
          label="Most expensive concert"
          value={mostExpensive.concert.concert_name}
          hint={formatMoney(mostExpensive.total)}
          icon={<Flame className="size-4 text-primary" />}
        />
        <StatCard
          label="Highest fun rating"
          value={highestFun.concert_name}
          hint={`${highestFun.fun_rating} / 10`}
          icon={<Sparkles className="size-4 text-primary" />}
        />
      </div>

      <DashboardCharts concerts={concerts} />
    </div>
  );
}

function Header() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-sm opacity-70">
        A quick look at your concerts, spending, and fun-for-the-money.
      </p>
    </div>
  );
}
