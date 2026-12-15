import { PosterCard } from "@/components/ui/PosterCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { isUnreleasedFilm, sortCollectionParts } from "@/lib/collection";
import { formatDateTr, yearOf } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { CollectionPart } from "@/lib/tmdb/collection-types";

const UPCOMING_BADGE = { label: "Yakında", className: "bg-emerald-500 text-white" };

function yearLabel(part: CollectionPart): string {
  if (isUnreleasedFilm(part.release_date)) {
    return formatDateTr(part.release_date) ?? "Tarih belirsiz";
  }
  return yearOf(part.release_date);
}

/** Serideki tüm filmler: yayın sırasına dizilmiş poster ızgarası. */
export function CollectionParts({ parts }: { parts: CollectionPart[] }) {
  if (parts.length === 0) return null;
  const sorted = sortCollectionParts(parts);

  return (
    <section className="animate-fade-up space-y-6">
      <SectionHeading
        eyebrow="Seri İçindeki Filmler"
        title="Koleksiyon Filmleri"
        aside={<span className="text-xs text-zinc-500">{parts.length} film</span>}
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {sorted.map((part) => (
          <PosterCard
            key={part.id}
            href={`/movie/${part.id}`}
            title={part.title || part.original_title || "Başlıksız Film"}
            year={yearLabel(part)}
            rating={part.vote_average}
            posterUrl={getTmdbImageUrl(part.poster_path, "w500")}
            badge={isUnreleasedFilm(part.release_date) ? UPCOMING_BADGE : undefined}
          />
        ))}
      </div>
    </section>
  );
}
