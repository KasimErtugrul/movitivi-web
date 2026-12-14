import Image from "next/image";
import { formatDateTr, formatRuntime, yearOf } from "@/lib/format";
import { pickLogoUrl } from "@/lib/media";
import type { MovieDetailModel, VideoResult } from "@/lib/tmdb/detail-types";
import { ScoreBadge } from "./ScoreBadge";

const CHIP =
  "rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-300 backdrop-blur-md";

interface HeroInfoProps {
  media: MovieDetailModel;
  title: string;
  trailer: VideoResult | null;
  onPlayTrailer: (video: { key: string; name: string }) => void;
}

function MetaChips({ media }: { media: MovieDetailModel }) {
  const date = formatDateTr(media.release_date);
  const runtime = formatRuntime(media.runtime);

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
      <span className="rounded-full bg-amber-400/20 px-3 py-1 font-semibold text-amber-300 ring-1 ring-amber-400/30">
        {media.status || "Vizyonda"}
      </span>
      {date && <span className={CHIP}>{date}</span>}
      {runtime && <span className={CHIP}>⏱ {runtime}</span>}
      {media.original_language && (
        <span className={`${CHIP} text-zinc-400 uppercase`}>Dil: {media.original_language}</span>
      )}
    </div>
  );
}

function TitleBlock({ media, title }: { media: MovieDetailModel; title: string }) {
  const logoUrl = pickLogoUrl(media.images?.logos);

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
          <span className="font-normal text-zinc-500">({yearOf(media.release_date)})</span>
        </h1>
      </div>
    );
  }

  return (
    <div>
      <h1 className="bg-gradient-to-br from-white via-zinc-100 to-zinc-400 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-6xl">
        {title}
      </h1>
      {media.original_title && media.original_title !== title && (
        <p className="mt-1.5 text-sm text-zinc-400">
          Orijinal Başlık: <span className="text-zinc-200">{media.original_title}</span>
        </p>
      )}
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

export function HeroInfo({ media, title, trailer, onPlayTrailer }: HeroInfoProps) {
  return (
    <div className="animate-fade-up-1 space-y-6 pb-2">
      <MetaChips media={media} />
      <TitleBlock media={media} title={title} />

      {media.tagline && (
        <p className="max-w-2xl border-l-2 border-amber-400 pl-4 text-lg font-light italic text-amber-200/90">
          “{media.tagline}”
        </p>
      )}

      {media.genres && media.genres.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {media.genres.map((g) => (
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
        <ScoreBadge score={media.vote_average ?? 0} voteCount={media.vote_count} />
        {media.popularity ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur-md">
            <div className="text-[11px] tracking-wider text-zinc-400 uppercase">Popülerlik Skoru</div>
            <div className="mt-0.5 text-base font-bold text-emerald-400">
              🔥 {media.popularity.toFixed(1)}
            </div>
          </div>
        ) : null}
        {trailer && (
          <TrailerButton
            onClick={() => onPlayTrailer({ key: trailer.key, name: trailer.name || title })}
          />
        )}
      </div>
    </div>
  );
}
