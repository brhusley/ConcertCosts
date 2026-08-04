"use client";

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
import { MemoryDiary } from "@/components/MemoryDiary";
import { EmptyState } from "@/components/EmptyState";
import { PageEnter, StaggerChildren } from "@/components/motion";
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
      <PageEnter className="page-section">
        <Header />
        <EmptyState />
      </PageEnter>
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
    .filter(
      (row): row is { concert: Concert; funPer100: number } =>
        row.funPer100 !== null,
    );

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
    <PageEnter className="page-section">
      <Header />

      <StaggerChildren className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total concerts"
          value={String(concerts.length)}
          icon={<Hash className="size-4" />}
        />
        <StatCard
          label="Total amount spent"
          value={formatMoney(totalSpent)}
          icon={<DollarSign className="size-4" />}
        />
        <StatCard
          label="Average cost per concert"
          value={formatMoney(avgCost)}
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          label="Average fun rating"
          value={`${formatNumber(avgFun, 1)} / 10`}
          icon={<Star className="size-4" />}
        />
        <StatCard
          label="Average cost per hour"
          value={avgCostPerHour === null ? "—" : formatMoney(avgCostPerHour)}
          icon={<Timer className="size-4" />}
        />
        <StatCard
          label="Best value concert"
          value={bestValue?.concert.concert_name ?? "—"}
          hint={
            bestValue
              ? `${formatNumber(bestValue.funPer100, 2)} Fun Points per $100`
              : undefined
          }
          icon={<Trophy className="size-4" />}
        />
        <StatCard
          label="Most expensive concert"
          value={mostExpensive.concert.concert_name}
          hint={formatMoney(mostExpensive.total)}
          icon={<Flame className="size-4" />}
        />
        <StatCard
          label="Highest fun rating"
          value={highestFun.concert_name}
          hint={`${highestFun.fun_rating} / 10`}
          icon={<Sparkles className="size-4" />}
        />
      </StaggerChildren>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_22rem] gap-6 items-start">
        <DashboardCharts concerts={concerts} />
        <div className="xl:sticky xl:top-24">
          <MemoryDiary concerts={concerts} />
        </div>
      </div>
    </PageEnter>
  );
}

function Header() {
  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">
        A quick look at your concerts, spending, and fun-for-the-money.
      </p>
    </div>
  );
}
