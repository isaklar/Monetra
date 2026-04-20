import type { CategorizedTransaction } from "@/lib/categorize";
import { getCategoryById } from "@/lib/categorize";
import { formatSEK } from "@/lib/analytics";

export function TransactionTable({
  transactions,
}: {
  transactions: CategorizedTransaction[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-4 text-text-muted font-medium">Date</th>
            <th className="text-left py-3 px-4 text-text-muted font-medium">Description</th>
            <th className="text-left py-3 px-4 text-text-muted font-medium">Category</th>
            <th className="text-right py-3 px-4 text-text-muted font-medium">Amount</th>
            <th className="text-right py-3 px-4 text-text-muted font-medium">Balance</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, i) => {
            const cat = getCategoryById(tx.categoryId);
            const isPositive = tx.amount > 0;
            return (
              <tr
                key={i}
                className="border-b border-border hover:bg-bg-elevated/50 transition-colors"
              >
                <td className="py-3 px-4 text-text-muted whitespace-nowrap font-mono text-xs">
                  {tx.date.replace(/\//g, "-")}
                </td>
                <td className="py-3 px-4 text-text max-w-xs truncate">
                  {tx.description}
                </td>
                <td className="py-3 px-4">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: cat.color + "20",
                      color: cat.color,
                    }}
                  >
                    {cat.icon} {cat.label}
                  </span>
                </td>
                <td
                  className={`py-3 px-4 text-right font-mono font-medium ${
                    isPositive ? "text-accent-2" : "text-text"
                  }`}
                >
                  {isPositive ? "+" : ""}
                  {formatSEK(tx.amount)}
                </td>
                <td className="py-3 px-4 text-right font-mono text-text-muted text-xs">
                  {formatSEK(tx.balance)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
