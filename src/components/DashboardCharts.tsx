"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatMoney,
  formatNumber,
  getCategoryTotals,
  getFunPointsPer100,
  getTotalCost,
  type Concert,
} from "@/lib/concerts";
import { PageEnter } from "@/components/motion";
import { useTheme } from "@/components/ThemeProvider";

function readCssColor(varName: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return value || fallback;
}

function useThemeChartColors() {
  const { theme } = useTheme();
  const [colors, setColors] = useState([
    "#c026d3",
    "#8b5cf6",
    "#06b6d4",
    "#22c55e",
    "#eab308",
    "#f97316",
    "#ef4444",
    "#64748b",
  ]);

  useEffect(() => {
    setColors([
      readCssColor("--color-primary", "#c026d3"),
      readCssColor("--color-secondary", "#8b5cf6"),
      readCssColor("--color-accent", "#06b6d4"),
      readCssColor("--color-info", "#22c55e"),
      readCssColor("--color-success", "#22c55e"),
      readCssColor("--color-warning", "#eab308"),
      readCssColor("--color-error", "#ef4444"),
      readCssColor("--color-neutral", "#64748b"),
    ]);
  }, [theme]);

  return colors;
}

export function DashboardCharts({ concerts }: { concerts: Concert[] }) {
  const colors = useThemeChartColors();
  const [isNarrow, setIsNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const sync = () => setIsNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const categoryData = getCategoryTotals(concerts).map((row) => ({
    name: row.name,
    value: Math.round(row.total * 100) / 100,
  }));

  const byConcert = [...concerts]
    .sort((a, b) => a.concert_date.localeCompare(b.concert_date))
    .map((c) => {
      const funPts = getFunPointsPer100(c);
      return {
        name: shortName(c.concert_name, isNarrow ? 12 : 18),
        total: Math.round(getTotalCost(c) * 100) / 100,
        fun: Number(c.fun_rating),
        funPer100: funPts === null ? 0 : Math.round(funPts * 100) / 100,
      };
    });

  return (
    <PageEnter className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <ChartCard title="Spending by cost category">
        {categoryData.length === 0 ? (
          <ChartEmpty />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={isNarrow ? 70 : 90}
                label={
                  isNarrow
                    ? false
                    : ({ name, percent }) =>
                        `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
                }
              >
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatMoney(Number(value))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard title="Total cost by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={byConcert}
            margin={{ top: 8, right: 8, left: 8, bottom: 48 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-25}
              textAnchor="end"
              interval={0}
              height={60}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              tickFormatter={(v) => `$${v}`}
              width={56}
              tick={{ fontSize: 11 }}
            />
            <Tooltip formatter={(value) => formatMoney(Number(value))} />
            <Bar
              dataKey="total"
              name="Total cost"
              fill={colors[0]}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fun rating by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={byConcert}
            margin={{ top: 8, right: 8, left: 8, bottom: 48 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-25}
              textAnchor="end"
              interval={0}
              height={60}
              tick={{ fontSize: 11 }}
            />
            <YAxis domain={[0, 10]} width={32} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar
              dataKey="fun"
              name="Fun rating"
              fill={colors[1]}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fun Points per $100 by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={byConcert}
            margin={{ top: 8, right: 8, left: 8, bottom: 48 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-25}
              textAnchor="end"
              interval={0}
              height={60}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              width={48}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => formatNumber(v, 1)}
            />
            <Tooltip
              formatter={(value) => [
                formatNumber(Number(value), 2),
                "Fun Points per $100",
              ]}
            />
            <Bar
              dataKey="funPer100"
              name="Fun Points per $100"
              fill={colors[2]}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </PageEnter>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="app-card app-card-hover">
      <div className="card-body">
        <h2 className="card-title text-base">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function ChartEmpty() {
  return (
    <div className="h-[280px] flex items-center justify-center text-sm opacity-60">
      No spending data yet
    </div>
  );
}

function shortName(name: string, max: number) {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}
