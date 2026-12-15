import Image from "next/image";
import Link from "next/link";
import { episodeCode } from "@/lib/tv";
import { formatDateTr, formatRuntime } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { TvEpisodeDetailModel } from "@/lib/tmdb/episode-types";

const CHIP = "rounded-full border border-white/10 bg-white/[0.05] px-3 py-1";

interface EpisodeHeroProps {
  episode: TvEpisodeDetailModel;
  showId: string;
  seasonNumber: string;
  showName?: string;
}

function HeroBackdrop({ episode }: { episode: TvEpisodeDetailModel }) {
  const still = getTmdbImageUrl(episode.still_path, "w780");
  const backdrop = getTmdbImageUrl(episode.images?.stills?.[0]?.file_path, "w780") ?? still;
  if (!backdrop) return null;

  return (
    <Image
      src={backdrop}
      alt={episode.name ?? "Bölüm"}
      fill
      priority
      sizes="100vw"
      className="object-cover opacity-30"
    />
  );
}

function HeroStill({ episode }: { episode: TvEpisodeDetailModel }) {
  const still = getTmdbImageUrl(episode.still_path, "w780");
  if (!still) {
    return (
      <div className="flex aspect-video w-full shrink-0 items-center justify-center self-start rounded-3xl border border-white/10 bg-white/[0.03] text-xs text-zinc-600 sm:w-80">
        Görsel Yok
      </div>
    );
  }

  return (
    <Image
      src={still}
      alt={episode.name ?? "Bölüm"}
      width={512}
      height={288}
      priority
      className="aspect-video w-full shrink-0 self-start rounded-3xl border border-white/15 object-cover shadow-2xl sm:w-80"
    />
  );
}

function HeroChips({ episode }: { episode: TvEpisodeDetailModel }) {
  const code = episodeCode(episode.episode_number, episode.season_number);
  const airDate = formatDateTr(episode.air_date ?? undefined);
  const runtime = formatRuntime(episode.runtime ?? undefined);
  const voted = (episode.vote_average ?? 0) > 0;
  const imdb = episode.external_ids?.imdb_id;

  return (
    <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-300">
      {code && <span className={`${CHIP} font-extrabold text-amber-300`}>{code}</span>}
      {airDate && <span className={CHIP}>{airDate}</span>}
      {runtime && <span className={CHIP}>{runtime}</span>}
      {voted && (
        <span className={`${CHIP} font-bold text-amber-300`}>
          ★ {episode.vote_average?.toFixed(1)}
          {episode.vote_count ? ` · ${episode.vote_count} oy` : ""}
        </span>
      )}
      {imdb && (
        <a
          href={`https://www.imdb.com/title/${imdb}/`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${CHIP} font-bold transition hover:border-amber-400/50 hover:text-amber-300`}
        >
          IMDb ↗
        </a>
      )}
    </div>
  );
}

/** Bölüm sayfasının üst bandı: sahne görseli, bölüm adı, sezon bağlantısı ve künye. */
export function EpisodeHero({ episode, showId, seasonNumber, showName }: EpisodeHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <HeroBackdrop episode={episode} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/85 to-[#070709]/40" />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:flex-row sm:items-end sm:px-6 lg:px-8">
        <HeroStill episode={episode} />

        <div className="animate-fade-up-1 min-w-0">
          <Link
            href={`/tv/${showId}/season/${seasonNumber}`}
            className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase transition hover:text-amber-300"
          >
            ← {showName ? `${showName} · ` : ""}Sezon {seasonNumber}
          </Link>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-5xl">
            {episode.name ?? `${episode.episode_number}. Bölüm`}
          </h1>

          <HeroChips episode={episode} />

          {episode.overview && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {episode.overview}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
