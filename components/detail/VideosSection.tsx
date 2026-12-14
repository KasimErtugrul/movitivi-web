import Image from "next/image";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { youtubeVideos } from "@/lib/media";
import type { VideoResult } from "@/lib/tmdb/detail-types";

const LIMIT = 6;

interface VideosSectionProps {
  videos?: VideoResult[];
  title: string;
  onPlay: (video: { key: string; name: string }) => void;
}

export function VideosSection({ videos, title, onPlay }: VideosSectionProps) {
  const list = youtubeVideos(videos).slice(0, LIMIT);
  if (list.length === 0) return null;

  return (
    <section className="space-y-5">
      <SectionHeading eyebrow="Klipler & Tanıtımlar" title="Videolar" />
      <ScrollRow itemClassName="w-72 sm:w-80">
        {list.map((vid) => (
          <button
            key={vid.id}
            type="button"
            onClick={() => onPlay({ key: vid.key, name: vid.name || title })}
            className="group w-full cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] text-left transition-all hover:-translate-y-1 hover:border-amber-400/50"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
              <Image
                src={`https://img.youtube.com/vi/${vid.key}/hqdefault.jpg`}
                alt={vid.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition group-hover:bg-black/15">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-base font-bold text-zinc-950 shadow-xl transition-transform group-hover:scale-110">
                  ▶
                </span>
              </div>
            </div>
            <div className="p-3.5">
              <div className="line-clamp-1 text-sm font-bold text-zinc-100 group-hover:text-amber-300">
                {vid.name}
              </div>
              <div className="mt-1 text-xs text-zinc-400">{vid.type}</div>
            </div>
          </button>
        ))}
      </ScrollRow>
    </section>
  );
}
