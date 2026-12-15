import Image from "next/image";
import Link from "next/link";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { BelongsToCollection } from "@/lib/tmdb/detail-types";

/** Film detayındaki koleksiyon kartı: tıklandığında /collection/[id] sayfasına gider. */
export function CollectionBanner({ collection }: { collection: BelongsToCollection }) {
  const backdrop = getTmdbImageUrl(collection.backdrop_path, "w780");
  const poster = getTmdbImageUrl(collection.poster_path, "w342");

  return (
    <Link
      href={`/collection/${collection.id}`}
      className="group relative block overflow-hidden rounded-3xl border border-amber-400/20 transition-all duration-300 hover:border-amber-400/60 hover:shadow-2xl hover:shadow-amber-500/10"
    >
      {backdrop && (
        <Image
          src={backdrop}
          alt={collection.name}
          fill
          sizes="100vw"
          className="object-cover opacity-35 transition-transform duration-700 group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/95 via-zinc-950/70 to-zinc-950/20" />
      <div className="relative flex items-center justify-between gap-6 p-6 sm:p-8">
        <div>
          <span className="text-[11px] font-bold tracking-[0.25em] text-amber-400 uppercase">
            Film Serisi / Koleksiyon
          </span>
          <h3 className="mt-2 text-2xl font-black text-white transition-colors group-hover:text-amber-200 sm:text-3xl">
            {collection.name}
          </h3>
          <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition-colors group-hover:text-amber-300">
            Serideki tüm filmleri gör <span aria-hidden="true">→</span>
          </span>
        </div>
        {poster && (
          <Image
            src={poster}
            alt={collection.name}
            width={76}
            height={112}
            className="h-28 w-[76px] shrink-0 rounded-xl border border-white/20 object-cover shadow-2xl"
          />
        )}
      </div>
    </Link>
  );
}
