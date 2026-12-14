"use client";

import { useEffect } from "react";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

interface ImageLightboxProps {
  filePath: string | null;
  alt: string;
  onClose: () => void;
}

export function ImageLightbox({ filePath, alt, onClose }: ImageLightboxProps) {
  useEffect(() => {
    if (!filePath) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [filePath, onClose]);

  if (!filePath) return null;

  const fullUrl = getTmdbImageUrl(filePath, "original");
  if (!fullUrl) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl transition-all"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up relative flex max-h-[90vh] max-w-6xl flex-col items-end gap-3"
      >
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-amber-400 hover:bg-amber-400 hover:text-zinc-950"
        >
          Kapat ✕ (ESC)
        </button>

        <img
          src={fullUrl}
          alt={alt}
          className="max-h-[82vh] w-auto rounded-2xl border border-white/10 object-contain shadow-2xl"
        />
      </div>
    </div>
  );
}
