import type { Insight } from "@/lib/analytics";

const STYLE_MAP: Record<
  Insight["type"],
  { bg: string; border: string; icon: string }
> = {
  warning: {
    bg: "bg-amber-950/40",
    border: "border-amber-700/30",
    icon: "⚠️",
  },
  success: {
    bg: "bg-emerald-950/40",
    border: "border-emerald-700/30",
    icon: "✅",
  },
  info: {
    bg: "bg-blue-950/40",
    border: "border-blue-700/30",
    icon: "ℹ️",
  },
  trend: {
    bg: "bg-purple-950/40",
    border: "border-purple-700/30",
    icon: "📈",
  },
};

export function InsightCard({ insight }: { insight: Insight }) {
  const style = STYLE_MAP[insight.type];
  return (
    <div
      className={`${style.bg} ${style.border} border rounded-xl p-4 transition-all hover:scale-[1.01]`}
    >
      <div className="flex items-start gap-3">
        <span className="text-lg mt-0.5">{style.icon}</span>
        <div>
          <h4 className="font-semibold text-text text-sm">{insight.title}</h4>
          <p className="text-text-muted text-sm mt-1">{insight.description}</p>
        </div>
      </div>
    </div>
  );
}

export function InsightList({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) {
    return (
      <p className="text-text-dim text-sm">
        Not enough data to generate insights yet.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {insights.map((insight, i) => (
        <InsightCard key={i} insight={insight} />
      ))}
    </div>
  );
}
