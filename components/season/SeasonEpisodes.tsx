import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { sortEpisodes } from "@/lib/season";
import { episodeCode } from "@/lib/tv";
import { formatDateTr, formatRuntime } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { TvEpisodeModel } from "@/lib/tmdb/season-types";

const CODE_BADGE =
  "absolute top-2.5 left-2.5 rounded-lg bg-black/70 px-2 py-0.5 text-[10px] font-extrabold text-amber-300 backdrop-blur-sm";
const RATING_BADGE =
  "absolute top-2.5 right-2.5 rounded-lg bg-amber-400/90 px-2 py-0.5 text-[10px] font-extrabold text-zinc-950";

function EpisodeStill({ episode }: { episode: TvEpisodeModel }) {
  const still = getTmdbImageUrl(episode.still_path, "w780");
  const code = episodeCode(episode.episode_number, episode.season_number);

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
      {still ? (
        <Image
          src={still}
          alt={episode.name ?? "Bölüm"}
          fill
          sizes="288px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-xs text-zinc-600">
          Görsel Yok
        </div>
      )}
      {code && <span className={CODE_BADGE}>{code}</span>}
      {(episode.vote_average ?? 0) > 0 && (
        <span className={RATING_BADGE}>★ {episode.vote_average?.toFixed(1)}</span>
      )}
    </div>
  );
}

function EpisodeGuests({ episode }: { episode: TvEpisodeModel }) {
  const guests = episode.guest_stars?.slice(0, 3).map((person) => person.name) ?? [];
  if (guests.length === 0) return null;

  return (
    <div className="mt-1.5 line-clamp-1 text-[11px] text-zinc-500">
      Konuk: {guests.join(", ")}
    </div>
  );
}

function EpisodeCard({ episode }: { episode: TvEpisodeModel }) {
  const airDate = formatDateTr(episode.air_date ?? undefined);
  const runtime = formatRuntime(episode.runtime ?? undefined);

  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/40 hover:bg-white/[0.06]">
      <EpisodeStill episode={episode} />
      <div className="p-3">
        <h3 className="line-clamp-1 text-sm font-black text-white group-hover:text-amber-300">
          {episode.episode_number}. Bölüm{episode.name ? ` — ${episode.name}` : ""}
        </h3>
        <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-zinc-400">
          {airDate && <span>{airDate}</span>}
          {runtime && <span>{runtime}</span>}
        </div>
        {episode.overview && (
          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-400">
            {episode.overview}
          </p>
        )}
        <EpisodeGuests episode={episode} />
      </div>
    </article>
  );
}

interface SeasonEpisodesProps {
  episodes?: TvEpisodeModel[];
  /** Verilirse kartlar bölüm detay sayfasına (`/tv/{id}/season/{s}/episode/{e}`) bağlanır. */
  showId?: string;
}

/** Sezonun tüm bölümleri: yatay kayan, tıklanınca bölüm detayına giden kart şeridi. */
export function SeasonEpisodes({ episodes, showId }: SeasonEpisodesProps) {
  const list = sortEpisodes(episodes);
  if (list.length === 0) return null;

  return (
    <section className="animate-fade-up space-y-5">
      <SectionHeading
        eyebrow="Bölüm Bölüm"
        title="Bölümler"
        aside={<span className="text-xs text-zinc-500">{list.length} bölüm</span>}
      />
      <ScrollRow itemClassName="w-64 sm:w-72">
        {list.map((episode) => (
          <Link
            key={episode.id}
            href={`/tv/${showId}/season/${episode.season_number}/episode/${episode.episode_number}`}
            className="group block"
          >
            <EpisodeCard episode={episode} />
          </Link>
        ))}
      </ScrollRow>
    </section>
  );
}
