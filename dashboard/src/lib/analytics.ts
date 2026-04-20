import type { MonthData } from "./csv-parser";
import type { CategorizedTransaction } from "./categorize";
import { categorizeAll, getCategoryById, CATEGORIES } from "./categorize";

export interface CategorySummary {
  categoryId: string;
  label: string;
  color: string;
  icon: string;
  total: number;
  count: number;
  percentage: number;
}

export interface DailySpend {
  date: string;
  day: number;
  amount: number;
}

export interface MonthSummary {
  year: number;
  month: number;
  monthName: string;
  totalExpenses: number;
  totalIncome: number;
  netFlow: number;
  transactionCount: number;
  avgDailySpend: number;
  topCategory: string;
  categoryBreakdown: CategorySummary[];
  dailySpending: DailySpend[];
  transactions: CategorizedTransaction[];
}

export function analyzeMonth(data: MonthData): MonthSummary {
  const categorized = categorizeAll(data.transactions);

  const expenses = categorized.filter((t) => t.amount < 0);
  const income = categorized.filter((t) => t.amount > 0);

  const totalExpenses = Math.abs(
    expenses.reduce((sum, t) => sum + t.amount, 0)
  );
  const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);

  // Category breakdown (expenses only)
  const categoryMap = new Map<string, { total: number; count: number }>();
  for (const tx of expenses) {
    const existing = categoryMap.get(tx.categoryId) || { total: 0, count: 0 };
    existing.total += Math.abs(tx.amount);
    existing.count += 1;
    categoryMap.set(tx.categoryId, existing);
  }

  const categoryBreakdown: CategorySummary[] = Array.from(categoryMap.entries())
    .map(([id, { total, count }]) => {
      const cat = getCategoryById(id);
      return {
        categoryId: id,
        label: cat.label,
        color: cat.color,
        icon: cat.icon,
        total: Math.round(total * 100) / 100,
        count,
        percentage: totalExpenses > 0 ? Math.round((total / totalExpenses) * 1000) / 10 : 0,
      };
    })
    .sort((a, b) => b.total - a.total);

  // Daily spending
  const dailyMap = new Map<string, number>();
  for (const tx of expenses) {
    const day = tx.date;
    dailyMap.set(day, (dailyMap.get(day) || 0) + Math.abs(tx.amount));
  }

  const dailySpending: DailySpend[] = Array.from(dailyMap.entries())
    .map(([date, amount]) => ({
      date,
      day: parseInt(date.split("/")[2]),
      amount: Math.round(amount * 100) / 100,
    }))
    .sort((a, b) => a.day - b.day);

  const daysInMonth = dailySpending.length || 1;

  return {
    year: data.year,
    month: data.month,
    monthName: data.monthName,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    totalIncome: Math.round(totalIncome * 100) / 100,
    netFlow: Math.round((totalIncome - totalExpenses) * 100) / 100,
    transactionCount: data.transactions.length,
    avgDailySpend: Math.round((totalExpenses / daysInMonth) * 100) / 100,
    topCategory: categoryBreakdown[0]?.label || "N/A",
    categoryBreakdown,
    dailySpending,
    transactions: categorized,
  };
}

export interface Insight {
  type: "warning" | "success" | "info" | "trend";
  title: string;
  description: string;
}

export function generateInsights(
  current: MonthSummary,
  allMonths: MonthSummary[]
): Insight[] {
  const insights: Insight[] = [];
  const previous = allMonths.find(
    (m) =>
      (m.year === current.year && m.month === current.month - 1) ||
      (m.year === current.year - 1 && m.month === 12 && current.month === 1)
  );

  // Compare to previous month
  if (previous) {
    const expDiff = current.totalExpenses - previous.totalExpenses;
    const pctChange = previous.totalExpenses > 0
      ? Math.round((expDiff / previous.totalExpenses) * 100)
      : 0;

    if (expDiff > 0) {
      insights.push({
        type: "warning",
        title: "Spending Increased",
        description: `You spent ${formatSEK(Math.abs(expDiff))} more than ${previous.monthName} (${pctChange > 0 ? "+" : ""}${pctChange}%).`,
      });
    } else {
      insights.push({
        type: "success",
        title: "Spending Decreased",
        description: `You spent ${formatSEK(Math.abs(expDiff))} less than ${previous.monthName} (${pctChange}%).`,
      });
    }

    // Category comparison
    for (const cat of current.categoryBreakdown.slice(0, 5)) {
      const prevCat = previous.categoryBreakdown.find(
        (c) => c.categoryId === cat.categoryId
      );
      if (prevCat) {
        const catDiff = cat.total - prevCat.total;
        const catPct = prevCat.total > 0
          ? Math.round((catDiff / prevCat.total) * 100)
          : 0;

        if (catPct > 30) {
          insights.push({
            type: "warning",
            title: `${cat.icon} ${cat.label} Up ${catPct}%`,
            description: `${cat.label} spending went from ${formatSEK(prevCat.total)} to ${formatSEK(cat.total)}.`,
          });
        } else if (catPct < -20) {
          insights.push({
            type: "success",
            title: `${cat.icon} ${cat.label} Down ${Math.abs(catPct)}%`,
            description: `${cat.label} spending went from ${formatSEK(prevCat.total)} to ${formatSEK(cat.total)}.`,
          });
        }
      }
    }
  }

  // Savings rate
  if (current.totalIncome > 0) {
    const savingsRate = Math.round(
      ((current.totalIncome - current.totalExpenses) / current.totalIncome) * 100
    );
    if (savingsRate > 20) {
      insights.push({
        type: "success",
        title: "Great Savings Rate",
        description: `You saved ${savingsRate}% of your income this month.`,
      });
    } else if (savingsRate > 0) {
      insights.push({
        type: "info",
        title: "Positive Balance",
        description: `You saved ${savingsRate}% of your income. Consider aiming for 20%+.`,
      });
    } else {
      insights.push({
        type: "warning",
        title: "Overspending",
        description: `You spent more than you earned this month. Net: ${formatSEK(current.netFlow)}.`,
      });
    }
  }

  // Top spending category
  if (current.categoryBreakdown.length > 0) {
    const top = current.categoryBreakdown[0];
    insights.push({
      type: "info",
      title: `Biggest Expense: ${top.icon} ${top.label}`,
      description: `${top.label} accounts for ${top.percentage}% of spending (${formatSEK(top.total)}).`,
    });
  }

  // Average daily spend
  if (allMonths.length > 1) {
    const allAvgs = allMonths.map((m) => m.avgDailySpend);
    const overallAvg = allAvgs.reduce((s, v) => s + v, 0) / allAvgs.length;
    if (current.avgDailySpend > overallAvg * 1.2) {
      insights.push({
        type: "warning",
        title: "Above-Average Daily Spending",
        description: `${formatSEK(current.avgDailySpend)}/day vs ${formatSEK(Math.round(overallAvg))} average.`,
      });
    }
  }

  // Large transactions
  const largeTransactions = current.transactions
    .filter((t) => t.amount < -3000 && t.categoryId !== "loans" && t.categoryId !== "housing")
    .sort((a, b) => a.amount - b.amount)
    .slice(0, 3);

  if (largeTransactions.length > 0) {
    insights.push({
      type: "info",
      title: "Notable Large Transactions",
      description: largeTransactions
        .map((t) => `${t.description.substring(0, 35)}: ${formatSEK(Math.abs(t.amount))}`)
        .join(" · "),
    });
  }

  return insights;
}

export function formatSEK(amount: number): string {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
