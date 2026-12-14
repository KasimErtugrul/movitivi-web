import Image from "next/image";
import Link from "next/link";

interface PosterCardProps {
  href: string;
  title: string;
  year: string;
  rating?: number;
  posterUrl: string | null;
  badge?: { label: string; className: string };
}

export function PosterCard({ href, title, year, rating, posterUrl, badge }: PosterCardProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, 20vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-3 text-center text-xs text-zinc-500">
            Poster Yok
          </div>
        )}
        {badge && (
          <span
            className={`absolute top-2.5 left-2.5 rounded-lg px-2 py-0.5 text-[10px] font-extrabold uppercase ${badge.className}`}
          >
            {badge.label}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <h3 className="line-clamp-1 text-sm font-bold text-zinc-100 transition-colors group-hover:text-amber-300">
          {title}
        </h3>
        <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
          <span>{year}</span>
          {typeof rating === "number" && rating > 0 && (
            <span className="rounded-md bg-amber-400/15 px-2 py-0.5 font-bold text-amber-300">
              ★ {rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
