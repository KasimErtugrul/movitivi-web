import { scoreRing } from "@/lib/media";

interface ScoreBadgeProps {
  score: number;
  voteCount?: number;
}

export function ScoreBadge({ score, voteCount }: ScoreBadgeProps) {
  const { circumference, dashOffset } = scoreRing(score);

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 backdrop-blur-md">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 52 52">
          <circle cx="26" cy="26" r="22" fill="transparent" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
          <circle
            cx="26"
            cy="26"
            r="22"
            fill="transparent"
            stroke="#fbbf24"
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-sm font-black text-white">{score.toFixed(1)}</span>
      </div>
      <div>
        <div className="text-xs font-bold tracking-wider text-zinc-300 uppercase">TMDB Puanı</div>
        <div className="text-xs text-zinc-400">
          {voteCount ? `${voteCount.toLocaleString("tr-TR")} oy` : "Henüz oy yok"}
        </div>
      </div>
    </div>
  );
}
