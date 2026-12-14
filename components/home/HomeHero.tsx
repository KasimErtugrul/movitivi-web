"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDateTr } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MediaItem } from "@/lib/tmdb/types";

const ROTATE_MS = 6000;

interface HomeHeroProps {
  items: MediaItem[];
}

function Overlays() {
  return (
    <>
      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/55 to-black/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/45 to-transparent" />
      <div className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full bg-amber-500/15 blur-[140px]" />
    </>
  );
}

function Backdrops({ items, index }: { items: MediaItem[]; index: number }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {items.map((item, i) => {
        const url = getTmdbImageUrl(item.backdrop_path, "original");
        if (!url) return null;
        return (
          <Image
            key={item.id}
            src={url}
            alt={item.title || "Film sahnesi"}
            fill
            priority={i === 0}
            sizes="100vw"
            className={`object-cover transition-opacity duration-[1200ms] ${
              i === index ? "animate-ken-burns opacity-50" : "opacity-0"
            }`}
          />
        );
      })}
      <Overlays />
    </div>
  );
}

function HeroContent({ item }: { item: MediaItem }) {
  const title = item.title || item.name || "Başlıksız Film";
  const date = formatDateTr(item.release_date);

  return (
    <div className="max-w-2xl space-y-5">
      <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3.5 py-1.5 text-xs font-bold tracking-widest text-amber-300 ring-1 ring-amber-400/30 uppercase">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
        Vizyonda
      </span>

      <h1 className="bg-gradient-to-br from-white via-zinc-100 to-zinc-400 bg-clip-text text-4xl font-black leading-tight tracking-tight text-transparent sm:text-6xl">
        {title}
      </h1>

      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        {date && (
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-300 backdrop-blur-md">
            {date}
          </span>
        )}
        {(item.vote_average ?? 0) > 0 && (
          <span className="rounded-full bg-amber-400/15 px-3 py-1 font-bold text-amber-300">
            ★ {item.vote_average?.toFixed(1)}
          </span>
        )}
      </div>

      {item.overview && (
        <p className="line-clamp-3 text-base leading-relaxed text-zinc-300 sm:text-lg">
          {item.overview}
        </p>
      )}

      <Link
        href={`/movie/${item.id}`}
        className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-4 text-sm font-extrabold text-zinc-950 shadow-[0_10px_35px_-5px_rgba(251,191,36,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_15px_45px_-5px_rgba(251,191,36,0.75)]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-950 text-xs text-amber-400 transition-transform group-hover:scale-110">
          ▶
        </span>
        Detayı Gör
      </Link>
    </div>
  );
}

function Dots({
  count,
  active,
  onSelect,
}: {
  count: number;
  active: number;
  onSelect: (index: number) => void;
}) {
  if (count <= 1) return null;

  return (
    <div className="mt-10 flex items-center gap-2.5">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Slayt ${i + 1}`}
          onClick={() => onSelect(i)}
          className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${
            i === active
              ? "w-8 bg-amber-400"
              : "w-3 bg-white/30 hover:bg-white/60"
          }`}
        />
      ))}
    </div>
  );
}

function EmptyHero() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center bg-[#070709] text-center">
      <div className="space-y-3">
        <h1 className="text-3xl font-black text-white">MoviTivi</h1>
        <p className="text-sm text-zinc-400">
          Şu anda gösterilecek film bulunamadı. Birazdan tekrar dene.
        </p>
      </div>
    </section>
  );
}

/** Ana sayfa vitrini: vizyondaki filmlerden otomatik dönen sinematik şerit. */
export function HomeHero({ items }: HomeHeroProps) {
  const [index, setIndex] = useState(0);
  const count = items.length;

  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(
      () => setIndex((current) => (current + 1) % count),
      ROTATE_MS
    );
    return () => clearInterval(timer);
  }, [count]);

  if (count === 0) return <EmptyHero />;

  const safeIndex = Math.min(index, count - 1);
  const active = items[safeIndex];

  return (
    <section className="relative min-h-[78vh] w-full overflow-hidden border-b border-white/10">
      <Backdrops items={items} index={safeIndex} />

      <div className="relative mx-auto flex min-h-[78vh] w-full max-w-7xl flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        <nav className="animate-fade-up flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-black tracking-tight text-white"
          >
            Movi<span className="text-amber-400">Tivi</span>
          </Link>
          <Link
            href="/search"
            className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wider text-zinc-200 uppercase backdrop-blur-md transition-all hover:border-amber-400/60 hover:bg-amber-400/10 hover:text-amber-300"
          >
            🔍 Ara
          </Link>
        </nav>

        <div className="animate-fade-up-1 pb-4">
          <HeroContent key={active.id} item={active} />
          <Dots count={count} active={safeIndex} onSelect={setIndex} />
        </div>
      </div>
    </section>
  );
}
