import Link from "next/link";
import { getAvailableYears, getAvailableMonths } from "@/lib/csv-parser";
import { getAllMonthData } from "@/lib/csv-parser";
import { analyzeMonth, formatSEK } from "@/lib/analytics";
import { TrendChart } from "@/components/charts";

const MONTH_FULL = [
  "", "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MONTH_SHORT = [
  "", "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export default function Home() {
  const years = getAvailableYears();
  const allData = getAllMonthData();
  const summaries = allData.map(analyzeMonth);

  const trendData = summaries.map((s) => ({
    label: `${MONTH_SHORT[s.month]} ${s.year}`,
    expenses: s.totalExpenses,
    income: s.totalIncome,
  }));

  const totalExpenses = summaries.reduce((s, m) => s + m.totalExpenses, 0);
  const totalIncome = summaries.reduce((s, m) => s + m.totalIncome, 0);
  const avgMonthlyExpense = summaries.length > 0 ? totalExpenses / summaries.length : 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-bg-elevated/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-sm"
              style={{ background: "linear-gradient(135deg, #6c63ff, #00d4aa)" }}>
              M
            </div>
            <h1 className="text-xl font-bold text-text">Monetra</h1>
          </div>
          <p className="text-text-muted text-sm">Personal Finance Dashboard</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <SummaryCard
            label="Total Income"
            value={formatSEK(totalIncome)}
            sub={`${summaries.length} months tracked`}
            accent="text-accent-2"
          />
          <SummaryCard
            label="Total Expenses"
            value={formatSEK(totalExpenses)}
            sub={`Avg ${formatSEK(avgMonthlyExpense)}/mo`}
            accent="text-red-400"
          />
          <SummaryCard
            label="Net Flow"
            value={formatSEK(totalIncome - totalExpenses)}
            sub={totalIncome - totalExpenses >= 0 ? "Positive" : "Negative"}
            accent={totalIncome - totalExpenses >= 0 ? "text-accent-2" : "text-red-400"}
          />
          <SummaryCard
            label="Months Tracked"
            value={String(summaries.length)}
            sub={years.length > 0 ? `${years[0]} — ${years[years.length - 1]}` : "No data"}
            accent="text-accent"
          />
        </div>

        {/* Trend Chart */}
        {trendData.length > 1 && (
          <div className="bg-bg-card border border-border rounded-2xl p-6 mb-8">
            <h2 className="text-lg font-semibold text-text mb-4">Income vs Expenses Trend</h2>
            <TrendChart data={trendData} />
            <div className="flex gap-6 mt-4 justify-center">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-accent-2" />
                <span className="text-text-muted">Income</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-text-muted">Expenses</span>
              </div>
            </div>
          </div>
        )}

        {/* Monthly Navigation */}
        <h2 className="text-lg font-semibold text-text mb-4">Browse by Month</h2>
        <div className="grid gap-6">
          {years
            .slice()
            .reverse()
            .map((year) => {
              const months = getAvailableMonths(year);
              return (
                <div key={year}>
                  <h3 className="text-sm font-medium text-text-muted mb-3 uppercase tracking-wider">
                    {year}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {months.map((month) => {
                      const summary = summaries.find(
                        (s) => s.year === year && s.month === month
                      );
                      return (
                        <Link
                          key={month}
                          href={`/${year}/${month}`}
                          className="bg-bg-card border border-border rounded-xl p-4 hover:bg-bg-elevated hover:border-border-hover transition-all group"
                        >
                          <div className="text-sm font-medium text-text group-hover:text-accent transition-colors">
                            {MONTH_FULL[month]}
                          </div>
                          {summary && (
                            <div className="mt-2 space-y-1">
                              <div className="text-xs text-text-muted">
                                Expenses:{" "}
                                <span className="text-red-400">
                                  {formatSEK(summary.totalExpenses)}
                                </span>
                              </div>
                              <div className="text-xs text-text-muted">
                                Income:{" "}
                                <span className="text-accent-2">
                                  {formatSEK(summary.totalIncome)}
                                </span>
                              </div>
                            </div>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      </main>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <div className="bg-bg-card border border-border rounded-2xl p-5">
      <p className="text-sm text-text-muted mb-1">{label}</p>
      <p className={`text-2xl font-bold ${accent}`}>{value}</p>
      <p className="text-xs text-text-dim mt-1">{sub}</p>
    </div>
  );
}
