import type { LabelCount } from "@/lib/person-stats";

interface BarChartHProps {
  data: LabelCount[];
  color?: string;
  delayMs?: number;
}

const COLORS: Record<string, string> = {
  amber: "bg-amber-400",
  sky: "bg-sky-400",
  emerald: "bg-emerald-400",
  purple: "bg-purple-400",
};

/** Yatay çubuk grafiği: etiket + animasyonlu çubuk + değer. */
export function BarChartH({ data, color = "amber", delayMs = 0 }: BarChartHProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-2.5">
      {data.map((item, i) => (
        <div key={item.label} className="flex items-center gap-3">
          <span className="w-28 shrink-0 truncate text-xs text-zinc-400" title={item.label}>
            {item.label}
          </span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/5">
            <div
              className={`animate-grow-x h-full rounded-full ${COLORS[color] ?? COLORS.amber}`}
              style={{
                width: `${Math.max(4, (item.value / max) * 100)}%`,
                animationDelay: `${delayMs + i * 60}ms`,
              }}
            />
          </div>
          <span className="w-8 shrink-0 text-right text-xs font-bold text-zinc-300 tabular-nums">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}
