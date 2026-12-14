import Image from "next/image";
import { formatDateTr, formatRuntime, yearOf } from "@/lib/format";
import { pickLogoUrl } from "@/lib/media";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { TvDetailModel, TvNetwork, TvCreator } from "@/lib/tmdb/tv-types";
import type { VideoResult } from "@/lib/tmdb/detail-types";
import { ScoreBadge } from "@/components/detail/ScoreBadge";
import { tvRunYears, tvScaleText, tvStatusLabel, tvStatusIsLive } from "@/lib/tv";

const CHIP =
  "rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-300 backdrop-blur-md";

interface TvHeroInfoProps {
  show: TvDetailModel;
  title: string;
  trailer: VideoResult | null;
  onPlayTrailer: (video: { key: string; name: string }) => void;
}

function StatusChip({ show }: { show: TvDetailModel }) {
  const live = tvStatusIsLive(show);
  const className = live
    ? "rounded-full bg-emerald-400/20 px-3 py-1 font-semibold text-emerald-300 ring-1 ring-emerald-400/30"
    : "rounded-full bg-amber-400/20 px-3 py-1 font-semibold text-amber-300 ring-1 ring-amber-400/30";

  return <span className={className}>{tvStatusLabel(show)}</span>;
}

function MetaChips({ show }: { show: TvDetailModel }) {
  const years = tvRunYears(
    show.first_air_date,
    show.last_air_date,
    show.in_production
  );
  const scale = tvScaleText(show.number_of_seasons, show.number_of_episodes);
  const runtime = formatRuntime(show.episode_run_time?.[0]);
  const nextAir = formatDateTr(show.next_episode_to_air?.air_date ?? undefined);

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
      <StatusChip show={show} />
      {years && <span className={CHIP}>📅 {years}</span>}
      {scale && (
        <span className="rounded-full bg-amber-400/15 px-3 py-1 font-bold text-amber-300">
          {scale}
        </span>
      )}
      {runtime && <span className={CHIP}>⏱ {runtime}</span>}
      {nextAir && (
        <span className={CHIP}>Yeni bölüm: {nextAir}</span>
      )}
    </div>
  );
}

function TitleBlock({ show, title }: { show: TvDetailModel; title: string }) {
  const logoUrl = pickLogoUrl(show.images?.logos);

  if (logoUrl) {
    return (
      <div className="space-y-3">
        <Image
          src={logoUrl}
          alt={title}
          width={448}
          height={112}
          className="h-auto max-h-28 w-auto max-w-md object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)]"
        />
        <h1 className="text-xl font-bold tracking-tight text-zinc-300 sm:text-2xl">
          {title}{" "}
          <span className="font-normal text-zinc-500">
            ({yearOf(show.first_air_date)})
          </span>
        </h1>
      </div>
    );
  }

  return (
    <div>
      <h1 className="bg-gradient-to-br from-white via-zinc-100 to-zinc-400 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-6xl">
        {title}
      </h1>
      {show.original_name && show.original_name !== title && (
        <p className="mt-1.5 text-sm text-zinc-400">
          Orijinal Başlık: <span className="text-zinc-200">{show.original_name}</span>
        </p>
      )}
    </div>
  );
}

function CreatorsRow({ creators }: { creators?: TvCreator[] }) {
  if (!creators || creators.length === 0) return null;
  const names = creators.slice(0, 3).map((c) => c.name).join(", ");

  return (
    <p className="text-sm text-zinc-400">
      <span className="font-semibold text-zinc-300">Yaratıcı: </span>
      {names}
    </p>
  );
}

function NetworksRow({ networks }: { networks?: TvNetwork[] }) {
  if (!networks || networks.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
        Kanal
      </span>
      {networks.slice(0, 4).map((network) => {
        const logo = getTmdbImageUrl(network.logo_path, "w342");
        return (
          <span
            key={network.id}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200"
          >
            {logo ? (
              <Image
                src={logo}
                alt={network.name}
                width={64}
                height={16}
                className="h-4 w-auto rounded bg-white/90 px-1 py-0.5 object-contain"
              />
            ) : (
              network.name
            )}
          </span>
        );
      })}
    </div>
  );
}

function TrailerButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-4 text-sm font-extrabold text-zinc-950 shadow-[0_10px_35px_-5px_rgba(251,191,36,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_15px_45px_-5px_rgba(251,191,36,0.75)]"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-950 text-xs text-amber-400 transition-transform group-hover:scale-110">
        ▶
      </span>
      Fragmanı İzle
    </button>
  );
}

export function TvHeroInfo({ show, title, trailer, onPlayTrailer }: TvHeroInfoProps) {
  return (
    <div className="animate-fade-up-1 space-y-6 pb-2">
      <MetaChips show={show} />
      <TitleBlock show={show} title={title} />

      {show.tagline && (
        <p className="max-w-2xl border-l-2 border-amber-400 pl-4 text-lg font-light italic text-amber-200/90">
          “{show.tagline}”
        </p>
      )}

      <CreatorsRow creators={show.created_by} />

      {show.genres && show.genres.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {show.genres.map((g) => (
            <span
              key={g.id}
              className="rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition hover:border-amber-400/50 hover:text-amber-300"
            >
              {g.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-6 pt-2">
        <ScoreBadge score={show.vote_average ?? 0} voteCount={show.vote_count} />
        {show.popularity ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur-md">
            <div className="text-[11px] tracking-wider text-zinc-400 uppercase">
              Popülerlik Skoru
            </div>
            <div className="mt-0.5 text-base font-bold text-emerald-400">
              🔥 {show.popularity.toFixed(1)}
            </div>
          </div>
        ) : null}
        {trailer && (
          <TrailerButton
            onClick={() => onPlayTrailer({ key: trailer.key, name: trailer.name || title })}
          />
        )}
      </div>

      <NetworksRow networks={show.networks} />
    </div>
  );
}
