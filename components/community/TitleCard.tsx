import Image from "next/image";
import Link from "next/link";
import { compactNumber, mediaTypeLabel } from "@/lib/community/format";
import type { TitleCardRow } from "@/types/supabase";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

const PLACEHOLDER = "/file.svg"; // poster yoksa

export function TitleCard({ item, note }: { item: TitleCardRow; note?: string | null }) {
  const poster = getTmdbImageUrl(item.poster_path, "w342");
  const href = item.media_type === "tv" ? `/tv/${item.tmdb_id}` : `/movie/${item.tmdb_id}`;

  return (
    <Link
      href={href}
      className="group w-40 shrink-0 sm:w-44"
      aria-label={`${item.title} detay`}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition group-hover:border-amber-400/50">
        <Image
          src={poster ?? PLACEHOLDER}
          alt={item.title}
          fill
          sizes="176px"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        {item.media_type && (
          <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur">
            {mediaTypeLabel(item.media_type)}
          </span>
        )}
        {item.primary_mood_name && (
          <span className="absolute bottom-2 left-2 rounded-full bg-amber-400/90 px-2 py-0.5 text-[10px] font-bold text-zinc-950">
            {item.primary_mood_name}
          </span>
        )}
      </div>
      <div className="mt-2.5 space-y-1">
        <h3 className="line-clamp-2 text-sm font-bold text-zinc-100 transition group-hover:text-amber-300">
          {item.title}
        </h3>
        <div className="flex items-center gap-2 text-[11px] text-zinc-500">
          {item.year ? <span>{item.year}</span> : null}
          <span>👁 {compactNumber(item.view_count)}</span>
          <span>💬 {compactNumber(item.comment_count)}</span>
          <span>❤ {compactNumber(item.like_count)}</span>
        </div>
        {note && <p className="line-clamp-2 text-[11px] leading-snug text-zinc-400 italic">“{note}”</p>}
      </div>
    </Link>
  );
}
