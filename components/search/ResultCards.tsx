import Image from "next/image";
import Link from "next/link";
import { PosterCard } from "@/components/ui/PosterCard";
import { yearOf } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MultiSearchResult } from "@/lib/tmdb/types";

function PersonCard({ item }: { item: MultiSearchResult }) {
  const profileUrl = getTmdbImageUrl(item.profile_path, "w342");
  const knownFor = (item.known_for ?? []).slice(0, 3);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-400/40">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        {profileUrl ? (
          <Image
            src={profileUrl}
            alt={item.name || "Kişi"}
            fill
            sizes="(max-width: 640px) 50vw, 20vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-3 text-center text-xs text-zinc-500">
            Profil Görseli Yok
          </div>
        )}
        <span className="absolute top-2.5 left-2.5 rounded-lg bg-sky-500/90 px-2 py-0.5 text-[10px] font-extrabold text-zinc-950 uppercase">
          Kişi
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="line-clamp-1 text-sm font-bold text-zinc-100 group-hover:text-amber-300">
            {item.name || item.original_name || "İsimsiz"}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            {item.known_for_department || "Sinema / TV"}
          </p>
        </div>
        <KnownFor items={knownFor} />
      </div>
    </div>
  );
}

function KnownFor({ items }: { items: NonNullable<MultiSearchResult["known_for"]> }) {
  if (items.length === 0) return null;

  return (
    <div className="mt-3 space-y-1 border-t border-white/10 pt-2.5">
      <div className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
        Öne Çıkan Yapımlar
      </div>
      <div className="flex flex-wrap gap-1">
        {items.map((kf) => (
          <Link
            key={`${kf.media_type}-${kf.id}`}
            href={`/${kf.media_type === "tv" ? "tv" : "movie"}/${kf.id}`}
            className="line-clamp-1 max-w-full rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-zinc-300 transition hover:bg-amber-400/20 hover:text-amber-300"
          >
            {kf.title || kf.name || kf.original_title || "Yapım"}
          </Link>
        ))}
      </div>
    </div>
  );
}

function MediaCard({ item }: { item: MultiSearchResult }) {
  const isTv = item.media_type === "tv";

  return (
    <PosterCard
      href={`/${isTv ? "tv" : "movie"}/${item.id}`}
      title={
        item.title || item.name || item.original_title || item.original_name || "Başlıksız"
      }
      year={yearOf(item.release_date || item.first_air_date)}
      rating={item.vote_average}
      posterUrl={getTmdbImageUrl(item.poster_path, "w500")}
      badge={{
        label: isTv ? "Dizi" : "Film",
        className: isTv
          ? "bg-purple-400/90 text-zinc-950"
          : "bg-amber-400/90 text-zinc-950",
      }}
    />
  );
}

export function SearchResultCard({ item }: { item: MultiSearchResult }) {
  return item.media_type === "person" ? <PersonCard item={item} /> : <MediaCard item={item} />;
}
