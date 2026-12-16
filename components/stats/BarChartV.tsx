import type { YearCount } from "@/lib/person-stats";

interface BarChartVProps {
  data: YearCount[];
  /** Her n etikette bir göster (dar alanlar için). */
  labelStep?: number;
  delayMs?: number;
}

/** Dikey çubuk grafiği: yıllara göre yapım sayısı gibi seriler için. */
export function BarChartV({ data, labelStep = 1, delayMs = 0 }: BarChartVProps) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="flex h-44 items-end gap-1">
      {data.map((item, i) => {
        const showLabel = i % labelStep === 0;
        return (
          <div key={item.year} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[10px] font-bold text-amber-300 opacity-0 transition-opacity group-hover:opacity-100 tabular-nums">
              {item.count}
            </span>
            <div
              className="animate-grow-y w-full max-w-7 rounded-t-sm bg-gradient-to-t from-amber-400/40 to-amber-400 transition-colors group-hover:from-amber-300/60 group-hover:to-amber-300"
              style={{
                height: `${Math.max(3, (item.count / max) * 82)}%`,
                animationDelay: `${delayMs + i * 25}ms`,
              }}
              title={`${item.year}: ${item.count} yapım`}
            />
            <span
              className={`text-[9px] text-zinc-500 tabular-nums ${showLabel ? "" : "invisible"}`}
            >
              {item.year}
            </span>
          </div>
        );
      })}
    </div>
  );
}
