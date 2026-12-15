import Image from "next/image";
import Link from "next/link";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { TvSeasonSummary } from "@/lib/tmdb/tv-types";
import { listableSeasons, seasonDisplayName } from "@/lib/tv";
import { yearOf } from "@/lib/format";

interface TvSeasonsSectionProps {
  seasons?: TvSeasonSummary[];
  /** Sezon kartlarının linki için dizi id'si. */
  showId: number;
}

function SeasonCard({ season, showId }: { season: TvSeasonSummary; showId: number }) {
  const posterUrl = getTmdbImageUrl(season.poster_path, "w342");

  return (
    <Link
      href={`/tv/${showId}/season/${season.season_number}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/50 hover:shadow-xl hover:shadow-amber-500/10"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={seasonDisplayName(season)}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-3 text-center text-xs text-zinc-500">
            Poster Yok
          </div>
        )}
        <span className="absolute top-2.5 left-2.5 rounded-lg bg-black/70 px-2 py-0.5 text-[10px] font-extrabold text-amber-300 uppercase backdrop-blur-sm">
          {season.episode_count ?? 0} Bölüm
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <h3 className="line-clamp-1 text-sm font-bold text-zinc-100 transition-colors group-hover:text-amber-300">
          {seasonDisplayName(season)}
        </h3>
        {season.overview && (
          <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-zinc-400">
            {season.overview}
          </p>
        )}
        <div className="mt-2.5 flex items-center justify-between text-xs text-zinc-400">
          <span>{yearOf(season.air_date)}</span>
          {(season.vote_average ?? 0) > 0 && (
            <span className="rounded-md bg-amber-400/15 px-2 py-0.5 font-bold text-amber-300">
              ★ {season.vote_average?.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function TvSeasonsSection({ seasons, showId }: TvSeasonsSectionProps) {
  const list = listableSeasons(seasons);
  if (list.length === 0) return null;

  return (
    <section className="space-y-5">
      <SectionHeading
        eyebrow="Sezon Sezon"
        title="Sezonlar"
        aside={
          <span className="text-xs text-zinc-500">{list.length} sezon listelendi</span>
        }
      />
      <ScrollRow itemClassName="w-40 sm:w-44">
        {list.map((season) => (
          <SeasonCard key={season.id} season={season} showId={showId} />
        ))}
      </ScrollRow>
    </section>
  );
}
