"use client";

import { useEffect } from "react";

interface TrailerModalProps {
  videoKey: string | null;
  title: string;
  onClose: () => void;
}

export function TrailerModal({ videoKey, title, onClose }: TrailerModalProps) {
  useEffect(() => {
    if (!videoKey) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [videoKey, onClose]);

  if (!videoKey) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md transition-opacity duration-300"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up w-full max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl shadow-amber-500/10"
      >
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-3.5">
          <h3 className="truncate pr-4 text-sm font-semibold text-zinc-100 sm:text-base">
            {title} — Fragman
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-zinc-700/80 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-300 transition hover:border-amber-400/60 hover:text-white"
          >
            Kapat (ESC)
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
