import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { PosterCard } from "@/components/ui/PosterCard";
import { formatDateTr, yearOf } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MediaItem } from "@/lib/tmdb/types";

interface HomeRowProps {
  eyebrow: string;
  title: string;
  items: MediaItem[];
  /** Kart linkleri ve rozet için medya tipi. */
  mediaType?: "movie" | "tv";
  /** "Yakında" rozeti + tarih gösterimi için. */
  upcoming?: boolean;
}

const CARD_CLASS = "w-40 sm:w-44";
const TV_BADGE = { label: "Dizi", className: "bg-sky-500/90 text-white" };
const UPCOMING_BADGE = { label: "Yakında", className: "bg-emerald-500 text-white" };

function cardMeta(
  item: MediaItem,
  mediaType: "movie" | "tv",
  upcoming: boolean
): {
  year: string;
  href: string;
  badge?: { label: string; className: string };
} {
  const dateStr = item.release_date || item.first_air_date || "";

  if (upcoming) {
    return {
      year: formatDateTr(dateStr) ?? "Tarih belirsiz",
      href: `/movie/${item.id}`,
      badge: UPCOMING_BADGE,
    };
  }

  return {
    year: yearOf(dateStr),
    href: `/${mediaType}/${item.id}`,
    badge: mediaType === "tv" ? TV_BADGE : undefined,
  };
}

export function HomeRow({
  eyebrow,
  title,
  items,
  mediaType = "movie",
  upcoming = false,
}: HomeRowProps) {
  if (items.length === 0) return null;

  return (
    <section className="animate-fade-up space-y-5">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        aside={<span className="text-xs text-zinc-500">{items.length} yapım</span>}
      />
      <ScrollRow itemClassName={CARD_CLASS}>
        {items.slice(0, 20).map((item) => {
          const meta = cardMeta(item, mediaType, upcoming);
          return (
            <PosterCard
              key={item.id}
              href={meta.href}
              title={item.title || item.name || "Başlıksız"}
              year={meta.year}
              rating={upcoming ? undefined : item.vote_average}
              posterUrl={getTmdbImageUrl(item.poster_path, "w500")}
              badge={meta.badge}
            />
          );
        })}
      </ScrollRow>
    </section>
  );
}
