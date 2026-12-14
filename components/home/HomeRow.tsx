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
  /** "Yakında" rozeti + tarih gösterimi için. */
  upcoming?: boolean;
}

const CARD_CLASS = "w-40 sm:w-44";

function cardMeta(item: MediaItem, upcoming: boolean): {
  year: string;
  badge?: { label: string; className: string };
} {
  if (upcoming) {
    return {
      year: formatDateTr(item.release_date) ?? "Tarih belirsiz",
      badge: { label: "Yakında", className: "bg-emerald-500 text-white" },
    };
  }
  return { year: yearOf(item.release_date) };
}

export function HomeRow({ eyebrow, title, items, upcoming = false }: HomeRowProps) {
  if (items.length === 0) return null;

  return (
    <section className="animate-fade-up space-y-5">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        aside={<span className="text-xs text-zinc-500">{items.length} film</span>}
      />
      <ScrollRow itemClassName={CARD_CLASS}>
        {items.slice(0, 20).map((item) => {
          const meta = cardMeta(item, upcoming);
          return (
            <PosterCard
              key={item.id}
              href={`/movie/${item.id}`}
              title={item.title || item.name || "Başlıksız Film"}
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
