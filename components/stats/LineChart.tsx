import type { RatingPoint } from "@/lib/person-stats";

interface LineChartProps {
  data: RatingPoint[];
  delayMs?: number;
}

const WIDTH = 320;
const HEIGHT = 130;
const PAD_X = 24;
const PAD_Y = 18;

/** Yıla göre ortalama puan trendi: SVG çizgi grafiği. */
export function LineChart({ data, delayMs = 0 }: LineChartProps) {
  if (data.length < 2) {
    return (
      <p className="py-8 text-center text-xs text-zinc-500">
        Trend için en az iki farklı yıl gerekiyor.
      </p>
    );
  }

  const ratings = data.map((d) => d.rating);
  const min = Math.min(...ratings) - 0.5;
  const max = Math.max(...ratings) + 0.5;
  const scaleX = (i: number) =>
    PAD_X + (i / (data.length - 1)) * (WIDTH - 2 * PAD_X);
  const scaleY = (rating: number) =>
    HEIGHT - PAD_Y - ((rating - min) / (max - min)) * (HEIGHT - 2 * PAD_Y);

  const points = data.map((d, i) => `${scaleX(i)},${scaleY(d.rating)}`).join(" ");
  const areaPoints = `${PAD_X},${HEIGHT - PAD_Y} ${points} ${scaleX(data.length - 1)},${HEIGHT - PAD_Y}`;
  const labelStep = Math.ceil(data.length / 6);

  return (
    <div className="animate-fade-up" style={{ animationDelay: `${delayMs}ms` }}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT + 14}`} className="w-full">
        <polygon points={areaPoints} className="fill-amber-400/10" />
        <polyline
          points={points}
          className="fill-none stroke-amber-400"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {data.map((d, i) => (
          <g key={d.year}>
            <circle cx={scaleX(i)} cy={scaleY(d.rating)} r="3" className="fill-amber-400">
              <title>{`${d.year}: ★ ${d.rating}`}</title>
            </circle>
            {i % labelStep === 0 && (
              <text
                x={scaleX(i)}
                y={HEIGHT + 10}
                textAnchor="middle"
                className="fill-zinc-500 text-[9px] tabular-nums"
              >
                {d.year}
              </text>
            )}
          </g>
        ))}
        <text x={PAD_X - 4} y={scaleY(max - 0.5) + 3} textAnchor="end" className="fill-zinc-500 text-[9px]">
          {max - 0.5 > 0 ? (max - 0.5).toFixed(1) : ""}
        </text>
        <text x={PAD_X - 4} y={scaleY(min + 0.5) + 3} textAnchor="end" className="fill-zinc-500 text-[9px]">
          {(min + 0.5).toFixed(1)}
        </text>
      </svg>
    </div>
  );
}
