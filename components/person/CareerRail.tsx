"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ageInYear,
  careerSegments,
  careerYearRange,
  type PersonCredit,
} from "@/lib/person";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

const MEDIA_DOT = {
  movie: { label: "Film", className: "bg-amber-400" },
  tv: { label: "Dizi", className: "bg-sky-400" },
};

type Segment = { year: number | null; items: PersonCredit[] };

function RailCard({
  credit,
  delayMs,
}: {
  credit: PersonCredit;
  delayMs: number;
}) {
  const poster = getTmdbImageUrl(credit.posterPath, "w342");
  const dot = MEDIA_DOT[credit.mediaType];
  const role = credit.roles.join(" • ");

  return (
    <Link
      href={`/${credit.mediaType}/${credit.id}`}
      className="group w-32 shrink-0 animate-fade-up sm:w-36"
      style={{ animationDelay: `${delayMs}ms` }}
      title={role || credit.title}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/10 bg-zinc-900 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-amber-400/50 group-hover:shadow-lg group-hover:shadow-amber-500/10">
        {poster ? (
          <Image
            src={poster}
            alt={credit.title}
            fill
            sizes="144px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-zinc-600">
            Görsel Yok
          </div>
        )}

        {(credit.rating ?? 0) > 0 && (
          <span className="absolute top-1.5 left-1.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur-sm">
            ★ {credit.rating!.toFixed(1)}
          </span>
        )}
        {credit.episodeCount ? (
          <span className="absolute top-1.5 right-1.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[9px] font-bold text-zinc-200 backdrop-blur-sm">
            {credit.episodeCount} bölüm
          </span>
        ) : null}

        {/* Hover'da beliren rol perdesi */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 pt-6 pb-2 opacity-0 transition-all duration-300 group-hover:opacity-100">
          <div className="line-clamp-2 text-[11px] font-semibold text-white">
            {role || "—"}
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-start gap-1.5">
        <span
          className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${dot.className}`}
          title={dot.label}
        />
        <div className="min-w-0">
          <div className="line-clamp-1 text-xs font-bold text-zinc-100 transition-colors group-hover:text-amber-300">
            {credit.title}
          </div>
          <div className="line-clamp-1 text-[11px] text-zinc-500">
            {credit.date ? credit.date.slice(0, 4) : dot.label}
          </div>
        </div>
      </div>
    </Link>
  );
}

function YearNode({
  segment,
  birthday,
}: {
  segment: Segment;
  birthday?: string | null;
}) {
  const age = ageInYear(birthday, segment.year);

  return (
    <div
      data-year={segment.year ?? ""}
      data-age={age ?? ""}
      className="relative z-10 flex h-5 items-center gap-2"
    >
      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 ring-4 ring-amber-400/15" />
      <span className="text-sm font-black text-amber-400 tabular-nums">
        {segment.year ?? "Tarih Belirsiz"}
      </span>
      {age !== null && (
        <span className="text-[11px] font-semibold text-zinc-400">
          {age} yaşında
        </span>
      )}
      <span className="text-[11px] text-zinc-600">
        · {segment.items.length} yapım
      </span>
    </div>
  );
}

/** Kariyer rayı: ince bir zaman çizgisi üzerinde yıl düğümleri ve sade kartlar. */
export function CareerRail({
  credits,
  birthday,
}: {
  credits: PersonCredit[];
  birthday?: string | null;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [currentLabel, setCurrentLabel] = useState<string | null>(null);
  const segments: Segment[] = careerSegments(credits);
  const range = careerYearRange(credits);

  // Giriş animasyonu için kartlara kademeli gecikme (toplam 300 ms ile sınırlı).
  const offsets: number[] = [];
  let count = 0;
  for (const segment of segments) {
    offsets.push(count);
    count += segment.items.length;
  }

  const handleScroll = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0);

    let label: string | null = null;
    for (const node of el.querySelectorAll<HTMLElement>("[data-year]")) {
      if (node.offsetLeft - el.scrollLeft <= 24) {
        const year = node.dataset.year;
        const age = node.dataset.age;
        label = year
          ? `${year}${age ? ` · ${age} yaşında` : ""}`
          : "Tarih Belirsiz";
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
      <div className="mb-4 flex items-center justify-between gap-3 px-1">
        <span className="text-xs text-zinc-500">
          {range ? `${range} · ` : ""}
          {credits.length} yapım · kaydırarak gezin
        </span>
        {currentLabel && (
          <span
            key={currentLabel}
            className="animate-year-swap shrink-0 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold whitespace-nowrap text-amber-300 tabular-nums"
          >
            {currentLabel}
          </span>
        )}
      </div>

      <div
        ref={rowRef}
        onScroll={handleScroll}
        className="no-scrollbar overflow-x-auto pb-2"
      >
        <div className="relative min-w-max pt-1">
          {/* Tüm ray boyunca uzanan ince zaman çizgisi */}
          <div className="pointer-events-none absolute top-[13px] left-0 h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="flex items-start gap-8">
            {segments.map((segment, si) => (
              <div key={segment.year ?? "tarihsiz"} className="flex flex-col gap-3">
                <YearNode segment={segment} birthday={birthday} />
                <div className="flex gap-3">
                  {segment.items.map((credit, i) => (
                    <RailCard
                      key={`${credit.mediaType}-${credit.id}`}
                      credit={credit}
                      delayMs={Math.min((offsets[si] + i) * 30, 300)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label="Geri kaydır"
        onClick={() => scroll("left")}
        className="absolute top-1/2 left-0 z-30 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-zinc-950/85 text-lg text-zinc-100 backdrop-blur-md transition-all hover:border-amber-400/70 hover:bg-amber-400 hover:text-zinc-950 md:flex md:opacity-0 md:group-hover/rail:opacity-100"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="İleri kaydır"
        onClick={() => scroll("right")}
        className="absolute top-1/2 right-0 z-30 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-zinc-950/85 text-lg text-zinc-100 backdrop-blur-md transition-all hover:border-amber-400/70 hover:bg-amber-400 hover:text-zinc-950 md:flex md:opacity-0 md:group-hover/rail:opacity-100"
      >
        ›
      </button>

      <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-amber-400/60 transition-[width] duration-150"
          style={{ width: `${8 + progress * 92}%` }}
        />
      </div>
    </div>
  );
}
