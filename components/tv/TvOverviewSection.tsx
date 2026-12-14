import type { TvDetailModel } from "@/lib/tmdb/tv-types";
import { TvFactSheet } from "./TvFactSheet";

interface TvOverviewSectionProps {
  show: TvDetailModel;
}

function Story({ show }: { show: TvDetailModel }) {
  return (
    <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8 lg:col-span-7">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Hikaye & Özet
        </div>
        <p className="text-base leading-relaxed text-zinc-200 sm:text-lg">
          {show.overview || "Bu dizi için henüz Türkçe özet eklenmemiş."}
        </p>
      </div>

      {show.last_episode_to_air?.name && (
        <div className="mt-8 border-t border-white/10 pt-6">
          <div className="mb-1 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
            Son Yayınlanan Bölüm
          </div>
          <div className="text-sm font-bold text-white">
            {show.last_episode_to_air.name}
          </div>
          {show.last_episode_to_air.overview && (
            <div className="mt-1 text-xs text-zinc-400">
              {show.last_episode_to_air.overview}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TvOverviewSection({ show }: TvOverviewSectionProps) {
  return (
    <section className="grid gap-6 lg:grid-cols-12">
      <Story show={show} />
      <div className="space-y-6 lg:col-span-5">
        <TvFactSheet show={show} />
      </div>
    </section>
  );
}
