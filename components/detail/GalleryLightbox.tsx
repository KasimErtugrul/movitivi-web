"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

interface GalleryLightboxProps {
  /** Albümdeki tüm resim yolları; index null değilse en az biri olmalı. */
  filePaths: string[];
  /** Açık olan resmin indeksi; null iken lightbox kapalıdır. */
  index: number | null;
  alt: string;
  onNavigate: (index: number) => void;
  onClose: () => void;
}

const SWIPE_THRESHOLD = 40;

/** Albüm lightbox'ı: oklar, klavye, dokunma kaydırma ve altta küçük resim şeridi. */
export function GalleryLightbox({ filePaths, index, alt, onNavigate, onClose }: GalleryLightboxProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const count = filePaths.length;
  const isOpen = index !== null && count > 0;
  const activeIndex = index ?? 0;

  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      onNavigate((index + delta + count) % count);
    },
    [index, count, onNavigate]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, go, onClose]);

  // Aktif küçük resmi şeritte görünür alana getir.
  useEffect(() => {
    const active = stripRef.current?.children[activeIndex] as HTMLElement | undefined;
    active?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [activeIndex]);

  if (!isOpen) return null;
  const fullUrl = getTmdbImageUrl(filePaths[activeIndex], "original");
  if (!fullUrl) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const delta = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(delta) > SWIPE_THRESHOLD) go(delta < 0 ? 1 : -1);
          touchX.current = null;
        }}
        className="animate-fade-up flex max-h-[92vh] w-full max-w-6xl flex-col items-center"
      >
        <div className="mb-3 flex w-full items-center justify-between gap-3">
          <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold text-white tabular-nums backdrop-blur-md">
            {activeIndex + 1} / {count}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-amber-400 hover:bg-amber-400 hover:text-zinc-950"
          >
            Kapat ✕ (ESC)
          </button>
        </div>

        {/* Sabit yükseklikte sahne: resim en-boy oranından bağımsız olarak
            aynı kutuya sığar, geçişlerde yerleşim zıplamaz. */}
        <div className="relative mx-auto h-[58vh] w-full max-w-5xl sm:h-[64vh]">
          <div key={filePaths[activeIndex]} className="animate-photo-in h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fullUrl}
              alt={`${alt} fotoğraf ${activeIndex + 1}`}
              className="h-full w-full rounded-2xl border border-white/10 bg-zinc-900 object-contain shadow-2xl"
            />
          </div>

          {/* Komşu resimleri gizlice ön yükle: geçişte boş kare görünmesin. */}
          {count > 1 &&
            [(activeIndex + 1) % count, (activeIndex - 1 + count) % count].map((i) => {
              const url = getTmdbImageUrl(filePaths[i], "original");
              return url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={`preload-${i}`} src={url} alt="" className="hidden" />
              ) : null;
            })}

          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Önceki fotoğraf"
                onClick={() => go(-1)}
                className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-xl text-white backdrop-blur-md transition hover:border-amber-400 hover:bg-amber-400 hover:text-zinc-950"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Sonraki fotoğraf"
                onClick={() => go(1)}
                className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-xl text-white backdrop-blur-md transition hover:border-amber-400 hover:bg-amber-400 hover:text-zinc-950"
              >
                ›
              </button>
            </>
          )}
        </div>

        {count > 1 && (
          <div ref={stripRef} className="no-scrollbar mt-4 flex w-full justify-start gap-2 overflow-x-auto py-1 sm:justify-center">
            {filePaths.map((filePath, i) => (
              <button
                key={`${filePath}-${i}`}
                type="button"
                aria-label={`Fotoğraf ${i + 1}`}
                onClick={() => onNavigate(i)}
                className={`shrink-0 cursor-pointer overflow-hidden rounded-lg transition-all duration-300 ${
                  i === activeIndex
                    ? "ring-2 ring-amber-400"
                    : "opacity-45 hover:opacity-90"
                }`}
              >
                <Image
                  src={getTmdbImageUrl(filePath, "w92") ?? ""}
                  alt=""
                  width={56}
                  height={84}
                  sizes="56px"
                  className="h-[84px] w-[56px] object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
