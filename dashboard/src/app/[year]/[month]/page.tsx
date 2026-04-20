import Link from "next/link";
import { notFound } from "next/navigation";
import { parseMonthCsv, getAllMonthData } from "@/lib/csv-parser";
import { analyzeMonth, generateInsights, formatSEK } from "@/lib/analytics";
import { CategoryPieChart, DailySpendChart, CategoryCompareChart } from "@/components/charts";
import { InsightList } from "@/components/insights";
import { TransactionTable } from "@/components/transaction-table";

const MONTH_FULL = [
  "", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface PageProps {
  params: Promise<{ year: string; month: string }>;
}

export default async function MonthPage({ params }: PageProps) {
  const { year: yearStr, month: monthStr } = await params;
  const year = parseInt(yearStr);
  const month = parseInt(monthStr);

  if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
    notFound();
  }

  const data = parseMonthCsv(year, month);
  if (!data) notFound();

  const summary = analyzeMonth(data);
  const allData = getAllMonthData();
  const allSummaries = allData.map(analyzeMonth);
  const insights = generateInsights(summary, allSummaries);

  // Previous month for comparison
  const prevSummary = allSummaries.find(
    (s) =>
      (s.year === year && s.month === month - 1) ||
      (s.year === year - 1 && s.month === 12 && month === 1)
  );

  // Category comparison data
  const compareData = summary.categoryBreakdown
    .filter((c) => c.categoryId !== "income")
    .slice(0, 8)
    .map((cat) => {
      const prev = prevSummary?.categoryBreakdown.find(
        (c) => c.categoryId === cat.categoryId
      );
      return {
        category: cat.label,
        current: cat.total,
        previous: prev?.total || 0,
        color: cat.color,
      };
    });

  // Navigation links
  const prevMonth =
    month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const nextMonth =
    month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };

  const hasPrev = allSummaries.some(
    (s) => s.year === prevMonth.year && s.month === prevMonth.month
  );
  const hasNext = allSummaries.some(
    (s) => s.year === nextMonth.year && s.month === nextMonth.month
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-bg-elevated/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-sm"
                style={{ background: "linear-gradient(135deg, #6c63ff, #00d4aa)" }}>
                M
              </div>
              <h1 className="text-xl font-bold text-text">Monetra</h1>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            {hasPrev && (
              <Link
                href={`/${prevMonth.year}/${prevMonth.month}`}
                className="px-3 py-1.5 text-sm bg-bg-card border border-border rounded-lg text-text-muted hover:bg-bg-elevated hover:text-text transition-colors"
              >
                ← {MONTH_FULL[prevMonth.month].slice(0, 3)}
              </Link>
            )}
            <span className="px-3 py-1.5 text-sm font-medium text-text">
              {MONTH_FULL[month]} {year}
            </span>
            {hasNext && (
              <Link
                href={`/${nextMonth.year}/${nextMonth.month}`}
                className="px-3 py-1.5 text-sm bg-bg-card border border-border rounded-lg text-text-muted hover:bg-bg-elevated hover:text-text transition-colors"
              >
                {MONTH_FULL[nextMonth.month].slice(0, 3)} →
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-text">
            {MONTH_FULL[month]} {year}
          </h2>
          <p className="text-text-muted mt-1">
            {summary.transactionCount} transactions
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <KpiCard label="Total Expenses" value={formatSEK(summary.totalExpenses)} accent="text-red-400" />
          <KpiCard label="Total Income" value={formatSEK(summary.totalIncome)} accent="text-accent-2" />
          <KpiCard
            label="Net Flow"
            value={formatSEK(summary.netFlow)}
            accent={summary.netFlow >= 0 ? "text-accent-2" : "text-red-400"}
          />
          <KpiCard label="Avg Daily Spend" value={formatSEK(summary.avgDailySpend)} accent="text-amber-400" />
          <KpiCard label="Top Category" value={summary.topCategory} accent="text-accent" />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Category Breakdown */}
          <div className="bg-bg-card border border-border rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-text mb-4">Spending by Category</h3>
            <CategoryPieChart data={summary.categoryBreakdown} />
            <div className="mt-4 space-y-2">
              {summary.categoryBreakdown
                .filter((c) => c.categoryId !== "income")
                .slice(0, 6)
                .map((cat) => (
                  <div key={cat.categoryId} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-sm text-text-muted">
                        {cat.icon} {cat.label}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-text font-medium">{formatSEK(cat.total)}</span>
                      <span className="text-text-dim ml-2">{cat.percentage}%</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Daily Spending */}
          <div className="bg-bg-card border border-border rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-text mb-4">Daily Spending</h3>
            <DailySpendChart data={summary.dailySpending} />
          </div>
        </div>

        {/* Insights & Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Insights */}
          <div className="bg-bg-card border border-border rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-text mb-4">💡 Insights</h3>
            <InsightList insights={insights} />
          </div>

          {/* Category Comparison */}
          {prevSummary && (
            <div className="bg-bg-card border border-border rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-text mb-2">
                vs {prevSummary.monthName}
              </h3>
              <p className="text-sm text-text-muted mb-4">Category-by-category comparison</p>
              <CategoryCompareChart data={compareData} />
              <div className="flex gap-6 mt-4 justify-center">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full bg-accent" />
                  <span className="text-text-muted">{MONTH_FULL[month]}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full bg-text-dim" />
                  <span className="text-text-muted">{prevSummary.monthName}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Transaction Table */}
        <div className="bg-bg-card border border-border rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-text mb-4">All Transactions</h3>
          <TransactionTable transactions={summary.transactions} />
        </div>
      </main>
    </div>
  );
}

function KpiCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="bg-bg-card border border-border rounded-2xl p-4">
      <p className="text-xs text-text-muted mb-1 uppercase tracking-wider">{label}</p>
      <p className={`text-xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}
