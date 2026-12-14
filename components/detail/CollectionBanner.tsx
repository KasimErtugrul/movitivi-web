import Image from "next/image";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { BelongsToCollection } from "@/lib/tmdb/detail-types";

export function CollectionBanner({ collection }: { collection: BelongsToCollection }) {
  const backdrop = getTmdbImageUrl(collection.backdrop_path, "w780");
  const poster = getTmdbImageUrl(collection.poster_path, "w342");

  return (
    <section className="relative overflow-hidden rounded-3xl border border-amber-400/25 bg-zinc-900/80 p-6 sm:p-8">
      {backdrop && (
        <Image
          src={backdrop}
          alt={collection.name}
          fill
          sizes="100vw"
          className="object-cover opacity-25"
        />
      )}
      <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">
            Film Serisi / Koleksiyon
          </span>
          <h3 className="mt-1 text-2xl font-black text-white">{collection.name}</h3>
        </div>
        {poster && (
          <Image
            src={poster}
            alt={collection.name}
            width={56}
            height={80}
            className="h-20 w-14 rounded-xl border border-white/20 object-cover shadow-lg"
          />
        )}
      </div>
    </section>
  );
}
