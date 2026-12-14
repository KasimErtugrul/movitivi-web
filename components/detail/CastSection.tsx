import Image from "next/image";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { Credits } from "@/lib/tmdb/detail-types";
import { SectionHeading } from "@/components/ui/SectionHeading";

const VISIBLE_CAST = 16;

export function CastSection({ credits }: { credits?: Credits }) {
  const cast = credits?.cast ?? [];
  if (cast.length === 0) return null;

  return (
    <section className="space-y-5">
      <SectionHeading
        eyebrow="Başroller & Kadro"
        title="Oyuncular"
        aside={<span className="text-xs text-zinc-500">{cast.length} oyuncu</span>}
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {cast.slice(0, VISIBLE_CAST).map((actor) => {
          const profile = getTmdbImageUrl(actor.profile_path, "w342");
          return (
            <div
              key={actor.credit_id || `${actor.id}-${actor.character}`}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/40 hover:bg-white/[0.06]"
            >
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
                {profile ? (
                  <Image
                    src={profile}
                    alt={actor.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 160px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-2 text-center text-xs text-zinc-600">
                    Görsel Yok
                  </div>
                )}
              </div>
              <div className="p-2.5">
                <div className="line-clamp-1 text-xs font-bold text-zinc-100 group-hover:text-amber-300">
                  {actor.name}
                </div>
                {actor.character && (
                  <div className="mt-0.5 line-clamp-1 text-[11px] text-zinc-400">{actor.character}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
