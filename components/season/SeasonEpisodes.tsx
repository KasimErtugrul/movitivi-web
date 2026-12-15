import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  episodeDirectors,
  episodeWriters,
  sortEpisodes,
} from "@/lib/season";
import { episodeCode } from "@/lib/tv";
import { formatRuntime, formatDateTr } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { TvEpisodeModel, TvEpisodePerson } from "@/lib/tmdb/season-types";

const CREW_CHIP =
  "rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-300";

function GuestStar({ person }: { person: TvEpisodePerson }) {
  const profile = getTmdbImageUrl(person.profile_path, "w342");
  return (
    <Link
      href={`/person/${person.id}`}
      className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center transition hover:opacity-80"
    >
      <div className="relative h-14 w-14 overflow-hidden rounded-full border border-white/15 bg-zinc-900">
        {profile ? (
          <Image src={profile} alt={person.name} fill sizes="56px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-[10px] text-zinc-600">—</div>
        )}
      </div>
      <span className="line-clamp-1 w-full text-[10px] font-bold text-zinc-200">{person.name}</span>
      {person.character && (
        <span className="line-clamp-1 w-full text-[9px] text-zinc-500">{person.character}</span>
      )}
    </Link>
  );
}

function EpisodeStill({ episode }: { episode: TvEpisodeModel }) {
  const still = getTmdbImageUrl(episode.still_path, "w780");
  const code = episodeCode(episode.episode_number, episode.season_number);

  return (
    <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-zinc-900 sm:w-72">
      {still ? (
        <Image
          src={still}
          alt={episode.name ?? "Bölüm"}
          fill
          sizes="(max-width: 640px) 100vw, 288px"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-xs text-zinc-600">Görsel Yok</div>
      )}
      {code && (
        <span className="absolute top-2.5 left-2.5 rounded-lg bg-black/70 px-2 py-0.5 text-[10px] font-extrabold text-amber-300 backdrop-blur-sm">
          {code}
        </span>
      )}
    </div>
  );
}

function EpisodeFacts({ episode }: { episode: TvEpisodeModel }) {
  const airDate = formatDateTr(episode.air_date ?? undefined);
  const runtime = formatRuntime(episode.runtime ?? undefined);
  const directors = episodeDirectors(episode);
  const writers = episodeWriters(episode);

  return (
    <>
      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-400">
        {airDate && <span>{airDate}</span>}
        {runtime && <span>{runtime}</span>}
        {(episode.vote_average ?? 0) > 0 && (
          <span className="rounded-md bg-amber-400/15 px-2 py-0.5 font-bold text-amber-300">
            ★ {episode.vote_average?.toFixed(1)}
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {directors.length > 0 && <span className={CREW_CHIP}>Yönetmen: {directors.join(", ")}</span>}
        {writers.length > 0 && <span className={CREW_CHIP}>Senaryo: {writers.join(", ")}</span>}
      </div>
    </>
  );
}

function EpisodeCard({ episode }: { episode: TvEpisodeModel }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-amber-400/30 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <EpisodeStill episode={episode} />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-black text-white">
            {episode.episode_number}. Bölüm{episode.name ? ` — ${episode.name}` : ""}
          </h3>
          <EpisodeFacts episode={episode} />
          {episode.overview && (
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-zinc-400">
              {episode.overview}
            </p>
          )}
        </div>
      </div>

      {(episode.guest_stars?.length ?? 0) > 0 && (
        <div className="mt-4 border-t border-white/5 pt-4">
          <div className="mb-2 text-[11px] font-bold tracking-widest text-zinc-500 uppercase">
            Konuk Oyuncular
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
            {episode.guest_stars!.slice(0, 12).map((person) => (
              <GuestStar key={`${person.id}-${person.character}`} person={person} />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

/** Sezonun tüm bölümleri: künye, konuk oyuncular ve özetle birlikte. */
export function SeasonEpisodes({ episodes }: { episodes?: TvEpisodeModel[] }) {
  const list = sortEpisodes(episodes);
  if (list.length === 0) return null;

  return (
    <section className="animate-fade-up space-y-6">
      <SectionHeading
        eyebrow="Bölüm Bölüm"
        title="Bölümler"
        aside={<span className="text-xs text-zinc-500">{list.length} bölüm</span>}
      />
      <div className="space-y-4">
        {list.map((episode) => (
          <EpisodeCard key={episode.id} episode={episode} />
        ))}
      </div>
    </section>
  );
}
