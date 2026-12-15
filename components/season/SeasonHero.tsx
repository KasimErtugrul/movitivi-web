import Image from "next/image";
import Link from "next/link";
import { seasonAverageVote, seasonTitle } from "@/lib/season";
import { formatDateTr } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { TvSeasonDetailModel } from "@/lib/tmdb/season-types";

const CHIP = "rounded-full border border-white/10 bg-white/[0.05] px-3 py-1";

interface SeasonHeroProps {
  season: TvSeasonDetailModel;
  showId: string;
  showName?: string;
}

/** Sezon sayfasının üst bandı: poster, sezon adı, dizi bağlantısı ve özet. */
export function SeasonHero({ season, showId, showName }: SeasonHeroProps) {
  const poster = getTmdbImageUrl(season.poster_path, "w342");
  const backdrop = getTmdbImageUrl(season.images?.backdrops?.[0]?.file_path, "w780");
  const title = seasonTitle(season);
  const average = seasonAverageVote(season.episodes);
  const episodeCount = season.episodes?.length ?? 0;

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      {backdrop && (
        <Image
          src={backdrop}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/85 to-[#070709]/40" />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:flex-row sm:items-end sm:px-6 lg:px-8">
        {poster ? (
          <Image
            src={poster}
            alt={title}
            width={224}
            height={336}
            priority
            className="w-44 shrink-0 self-start rounded-3xl border border-white/15 shadow-2xl sm:w-56"
          />
        ) : (
          <div className="flex h-56 w-44 shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] text-xs text-zinc-600 sm:w-56">
            Poster Yok
          </div>
        )}

        <div className="animate-fade-up-1">
          <Link
            href={`/tv/${showId}`}
            className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase transition hover:text-amber-300"
          >
            ← {showName || "Diziyi Gör"}
          </Link>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-5xl">{title}</h1>

          <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-300">
            {formatDateTr(season.air_date ?? undefined) && (
              <span className={CHIP}>{formatDateTr(season.air_date ?? undefined)}</span>
            )}
            {episodeCount > 0 && <span className={CHIP}>{episodeCount} Bölüm</span>}
            {average !== null && (
              <span className={`${CHIP} font-bold text-amber-300`}>
                ★ {average.toFixed(1)} sezon ortalaması
              </span>
            )}
          </div>

          {season.overview && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {season.overview}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
