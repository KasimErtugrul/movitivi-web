"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ageInYear,
  careerSegments,
  type PersonCredit,
} from "@/lib/person";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

const MEDIA_BADGE = {
  movie: { label: "Film", className: "bg-amber-400 text-zinc-950" },
  tv: { label: "Dizi", className: "bg-sky-400 text-zinc-950" },
};

type Segment = { year: number | null; items: PersonCredit[] };

function RailCard({ credit }: { credit: PersonCredit }) {
  const poster = getTmdbImageUrl(credit.posterPath, "w342");
  const badge = MEDIA_BADGE[credit.mediaType];

  return (
    <Link
      href={`/${credit.mediaType}/${credit.id}`}
      className="group w-32 shrink-0 sm:w-36"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-amber-400/40">
        {poster ? (
          <Image
            src={poster}
            alt={credit.title}
            fill
            sizes="144px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-zinc-600">
            Görsel Yok
          </div>
        )}
        <span
          className={`absolute top-2 right-2 rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${badge.className}`}
        >
          {badge.label}
        </span>
        {(credit.rating ?? 0) > 0 && (
          <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur-sm">
            ★ {credit.rating!.toFixed(1)}
          </span>
        )}
      </div>
      <div className="p-2">
        <div className="line-clamp-1 text-xs font-bold text-zinc-100 transition-colors group-hover:text-amber-300">
          {credit.title}
        </div>
        <div className="line-clamp-1 text-[11px] text-zinc-400">
          {credit.roles.join(" • ") || "—"}
        </div>
        {credit.episodeCount ? (
          <div className="text-[10px] text-zinc-500">{credit.episodeCount} bölüm</div>
        ) : null}
      </div>
    </Link>
  );
}

function YearMarker({ segment, birthday }: { segment: Segment; birthday?: string | null }) {
  const age = ageInYear(birthday, segment.year);

  return (
    <div
      data-year={segment.year ?? ""}
      data-age={age ?? ""}
      className="sticky left-0 z-20 flex w-[72px] shrink-0 flex-col items-center justify-center gap-1 self-stretch rounded-2xl border border-white/10 border-l-2 border-l-amber-400 bg-[#0a0a0e]/95 py-3 shadow-[6px_0_18px_rgba(0,0,0,0.65)] backdrop-blur-sm sm:w-20"
    >
      <span className="text-lg font-black text-amber-400 sm:text-xl">
        {segment.year ?? "—"}
      </span>
      {age !== null && (
        <span className="text-[10px] font-bold text-amber-300">{age} yaşında</span>
      )}
      <span className="text-[10px] text-zinc-500">{segment.items.length} yapım</span>
    </div>
  );
}

/** Kariyer rayı: eskiden yeniye yatay kayış; yapışkan yıl kartları ve ilerleme çubuğu. */
export function CareerRail({ credits, birthday }: { credits: PersonCredit[]; birthday?: string | null }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [currentLabel, setCurrentLabel] = useState<string | null>(null);
  const segments: Segment[] = careerSegments(credits);

  const handleScroll = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0);

    let label: string | null = null;
    for (const marker of el.querySelectorAll<HTMLElement>("[data-year]")) {
      if (marker.offsetLeft - el.scrollLeft <= 48) {
        const year = marker.dataset.year;
        const age = marker.dataset.age;
        label = year ? `${year}${age ? ` · ${age} yaşında` : ""}` : "Tarih Belirsiz";
      }
    }
    setCurrentLabel(label);
  }, []);

  useEffect(() => {
    handleScroll();
  }, [handleScroll]);

  const scroll = (direction: "left" | "right") => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -el.clientWidth * 0.8 : el.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <div className="group/rail relative">
      <div
        ref={rowRef}
        onScroll={handleScroll}
        className="no-scrollbar overflow-x-auto py-2"
      >
        <div className="relative flex min-w-max items-stretch gap-6">
          <div className="pointer-events-none absolute top-1/2 h-px w-full -translate-y-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          {segments.map((segment) => (
            <div key={segment.year ?? "tarihsiz"} className="flex items-stretch gap-3">
              <YearMarker segment={segment} birthday={birthday} />
              {segment.items.map((credit) => (
                <RailCard key={`${credit.mediaType}-${credit.id}`} credit={credit} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        aria-label="Geri kaydır"
        onClick={() => scroll("left")}
        className="absolute top-1/2 left-0 z-30 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-zinc-950/85 text-lg text-zinc-100 shadow-xl backdrop-blur-md transition-all hover:border-amber-400/70 hover:bg-amber-400 hover:text-zinc-950 md:flex md:opacity-0 md:group-hover/rail:opacity-100"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="İleri kaydır"
        onClick={() => scroll("right")}
        className="absolute top-1/2 right-0 z-30 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-zinc-950/85 text-lg text-zinc-100 shadow-xl backdrop-blur-md transition-all hover:border-amber-400/70 hover:bg-amber-400 hover:text-zinc-950 md:flex md:opacity-0 md:group-hover/rail:opacity-100"
      >
        ›
      </button>

      <div className="mt-2 flex items-center gap-3 px-1">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400/60 to-amber-400"
            style={{ width: `${6 + progress * 94}%` }}
          />
        </div>
        <span className="w-44 shrink-0 text-right text-xs font-bold tabular-nums text-amber-300">
          {currentLabel ?? "Yolculuğu kaydır →"}
        </span>
      </div>
    </div>
  );
}
