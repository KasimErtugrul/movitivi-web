interface DonutSlice {
  label: string;
  value: number;
  /** Tailwind stroke sınıfı, ör. "stroke-amber-400". */
  strokeClass: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  /** Merkezde gösterilen büyük değer. */
  centerValue?: string;
  centerLabel?: string;
  delayMs?: number;
}

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Halka grafik: dilimler sırayla animasyonlu çizilir, merkezde özet değer. */
export function DonutChart({ slices, centerValue, centerLabel, delayMs = 0 }: DonutChartProps) {
  const total = Math.max(
    slices.reduce((sum, slice) => sum + slice.value, 0),
    1
  );

  const lengths = slices.map((slice) => (slice.value / total) * CIRCUMFERENCE);
  const arcs = slices.map((slice, i) => ({
    ...slice,
    length: lengths[i],
    offset: lengths.slice(0, i).reduce((sum, length) => sum + length, 0),
  }));

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 110 110" className="h-36 w-36 shrink-0 -rotate-90">
        <circle cx="55" cy="55" r={RADIUS} className="fill-none stroke-white/5" strokeWidth="12" />
        {arcs.map((arc, i) => (
          <circle
            key={arc.label}
            cx="55"
            cy="55"
            r={RADIUS}
            className={`animate-draw fill-none ${arc.strokeClass}`}
            strokeWidth="12"
            strokeLinecap="butt"
            strokeDasharray={`${arc.length} ${CIRCUMFERENCE - arc.length}`}
            strokeDashoffset={-arc.offset}
            style={{ animationDelay: `${delayMs + i * 200}ms` }}
          >
            <title>{`${arc.label}: ${arc.value}`}</title>
          </circle>
        ))}
      </svg>

      <div className="min-w-0 flex-1 space-y-1.5">
        {centerValue && (
          <div className="text-xl font-black text-white tabular-nums">
            {centerValue}
            {centerLabel && (
              <span className="ml-1.5 text-xs font-semibold text-zinc-500">{centerLabel}</span>
            )}
          </div>
        )}
        {arcs.map((arc) => (
          <div key={arc.label} className="flex items-center gap-2 text-xs">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${arc.strokeClass.replace("stroke-", "bg-")}`} />
            <span className="text-zinc-300">{arc.label}</span>
            <span className="ml-auto font-bold text-zinc-400 tabular-nums">{arc.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
