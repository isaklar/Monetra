"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import type { CategorySummary, DailySpend } from "@/lib/analytics";
import { formatSEK } from "@/lib/analytics";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fmtValue = (value: any) => [formatSEK(Number(value)), ""];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fmtSpent = (value: any) => [formatSEK(Number(value)), "Spent"];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fmtTrend = (value: any, name: any) => [
  formatSEK(Number(value)),
  name === "expenses" ? "Expenses" : "Income",
];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fmtCompare = (value: any, name: any) => [
  formatSEK(Number(value)),
  name === "current" ? "This Month" : "Last Month",
];

const TOOLTIP_STYLE = {
  background: "#16161a",
  border: "1px solid rgba(255, 255, 255, 0.06)",
  borderRadius: "12px",
  color: "#ededef",
};

export function CategoryPieChart({ data }: { data: CategorySummary[] }) {
  const filtered = data.filter((c) => c.categoryId !== "income");

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={filtered}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={110}
          paddingAngle={2}
          dataKey="total"
          nameKey="label"
        >
          {filtered.map((entry) => (
            <Cell key={entry.categoryId} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={fmtValue}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function DailySpendChart({ data }: { data: DailySpend[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="day" stroke="#8b8b8e" fontSize={12} />
        <YAxis stroke="#8b8b8e" fontSize={12} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={fmtSpent}
          labelFormatter={(label) => `Day ${label}`}
        />
        <Bar dataKey="amount" fill="#6c63ff" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TrendChart({ data }: { data: { label: string; expenses: number; income: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="label" stroke="#8b8b8e" fontSize={12} />
        <YAxis stroke="#8b8b8e" fontSize={12} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={fmtTrend}
        />
        <Area
          type="monotone"
          dataKey="income"
          stroke="#00d4aa"
          fillOpacity={1}
          fill="url(#colorIncome)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="expenses"
          stroke="#ef4444"
          fillOpacity={1}
          fill="url(#colorExpenses)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CategoryCompareChart({
  data,
}: {
  data: { category: string; current: number; previous: number; color: string }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data} layout="vertical" barGap={2}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
        <XAxis type="number" stroke="#8b8b8e" fontSize={12} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
        <YAxis type="category" dataKey="category" stroke="#8b8b8e" fontSize={11} width={120} />
        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          formatter={fmtCompare}
        />
        <Bar dataKey="previous" fill="#5a5a5d" radius={[0, 4, 4, 0]} name="previous" barSize={12} />
        <Bar dataKey="current" fill="#6c63ff" radius={[0, 4, 4, 0]} name="current" barSize={12} />
      </BarChart>
    </ResponsiveContainer>
  );
}
