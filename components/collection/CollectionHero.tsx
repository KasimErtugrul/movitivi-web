import Image from "next/image";
import { collectionYearRange } from "@/lib/collection";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { CollectionModel } from "@/lib/tmdb/collection-types";

/** Koleksiyon sayfasının üst bandı: backdrop, poster, başlık ve seri açıklaması. */
export function CollectionHero({ collection }: { collection: CollectionModel }) {
  const backdrop = getTmdbImageUrl(collection.backdrop_path, "w780");
  const poster = getTmdbImageUrl(collection.poster_path, "w342");
  const years = collectionYearRange(collection.parts);
  const count = collection.parts.length;

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      {backdrop && (
        <Image
          src={backdrop}
          alt={collection.name}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-35"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/80 to-[#070709]/30" />
      <div className="relative mx-auto flex max-w-7xl items-end gap-6 px-4 py-14 sm:px-6 lg:px-8">
        {poster && (
          <Image
            src={poster}
            alt={collection.name}
            width={160}
            height={240}
            className="hidden w-40 shrink-0 rounded-2xl border border-white/15 shadow-2xl sm:block"
          />
        )}
        <div className="animate-fade-up">
          <span className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase">
            Film Serisi / Koleksiyon
          </span>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-5xl">{collection.name}</h1>
          <p className="mt-3 text-sm font-semibold text-zinc-400">
            {count} film{years ? ` • ${years}` : ""}
          </p>
          {collection.overview && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {collection.overview}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
