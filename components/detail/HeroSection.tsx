import Image from "next/image";
import Link from "next/link";
import { pickBestTrailer } from "@/lib/media";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MovieDetailModel } from "@/lib/tmdb/detail-types";
import { ExternalLinks } from "./ExternalLinks";
import { HeroInfo } from "./HeroInfo";

interface HeroSectionProps {
  media: MovieDetailModel;
  title: string;
  onPlayTrailer: (video: { key: string; name: string }) => void;
}

function Backdrop({ url, title }: { url: string; title: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <Image
        src={url}
        alt={title}
        fill
        priority
        sizes="100vw"
        className="animate-ken-burns object-cover object-center opacity-40"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/70 to-black/40" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/65 to-transparent" />
      <div className="absolute -top-32 left-1/3 h-96 w-96 rounded-full bg-amber-500/15 blur-[140px]" />
    </div>
  );
}

function Poster({ media, title }: { media: MovieDetailModel; title: string }) {
  const posterUrl = getTmdbImageUrl(media.poster_path, "w500");

  return (
    <div className="animate-fade-up animate-float-slow group relative mx-auto aspect-[2/3] w-64 overflow-hidden rounded-3xl border border-white/20 bg-zinc-900 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.9)] lg:mx-0 lg:w-full">
      {posterUrl ? (
        <Image
          src={posterUrl}
          alt={title}
          fill
          sizes="(max-width: 1024px) 256px, 310px"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-zinc-500">
          Poster Bulunamadı
        </div>
      )}
      {media.adult && (
        <span className="absolute top-3 right-3 rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
          +18
        </span>
      )}
    </div>
  );
}

export function HeroSection({ media, title, onPlayTrailer }: HeroSectionProps) {
  const backdropUrl = getTmdbImageUrl(media.backdrop_path, "original");

  return (
    <section className="relative min-h-[78vh] w-full overflow-hidden border-b border-white/10">
      {backdropUrl && <Backdrop url={backdropUrl} title={title} />}

      <div className="relative mx-auto flex max-w-7xl flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        <nav className="animate-fade-up flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wider text-zinc-200 uppercase backdrop-blur-md transition-all hover:border-amber-400/60 hover:bg-amber-400/10 hover:text-amber-300"
          >
            <span className="transition-transform group-hover:-translate-x-1">←</span>
            MoviTivi Keşfet
          </Link>
          <ExternalLinks media={media} />
        </nav>

        <div className="mt-12 grid items-end gap-10 lg:grid-cols-[310px_1fr]">
          <Poster media={media} title={title} />
          <HeroInfo
            media={media}
            title={title}
            trailer={pickBestTrailer(media.videos?.results)}
            onPlayTrailer={onPlayTrailer}
          />
        </div>
      </div>
    </section>
  );
}
