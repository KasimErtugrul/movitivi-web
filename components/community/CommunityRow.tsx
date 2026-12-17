import Link from "next/link";
import { TitleCard } from "./TitleCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { TitleCardRow, ApprovedRecommendationRow } from "@/types/supabase";

interface CommunityRowProps {
  title: string;
  eyebrow?: string;
  href?: string;
  items?: TitleCardRow[];
  /** Sizden! satırı: onaylı tavsiyeler farklı alanlarla gelir. */
  recommendations?: ApprovedRecommendationRow[];
  emptyText?: string;
}

/** Topluluk şeridi: kart listesi + (varsa) "Tümünü gör" bağlantısı. */
export function CommunityRow({ title, eyebrow = "", href, items, recommendations, emptyText }: CommunityRowProps) {
  const hasItems = (items?.length ?? 0) > 0 || (recommendations?.length ?? 0) > 0;
  if (!hasItems) {
    return (
      <section className="space-y-4">
        <SectionHeading eyebrow={eyebrow} title={title} />
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">
          {emptyText ?? "Henüz içerik yok. İlk yorumu sen yazabilirsin!"}
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        aside={
          href ? (
            <Link
              href={href}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/60 hover:text-amber-300"
            >
              Tümünü gör →
            </Link>
          ) : undefined
        }
      />
      {recommendations && recommendations.length > 0 ? (
        <div className="no-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 py-2">
          {recommendations.map((rec) => (
            <TitleCard
              key={rec.recommendation_id}
              item={{
                id: rec.title_id,
                tmdb_id: rec.tmdb_id,
                media_type: rec.media_type,
                title: rec.title,
                original_title: null,
                year: rec.year,
                poster_path: rec.poster_path,
                view_count: rec.view_count,
                comment_count: rec.comment_count,
                like_count: rec.like_count,
                watched_count: 0,
                watchlist_count: 0,
                created_at: rec.recommended_at,
                primary_mood_slug: rec.primary_mood_slug,
                primary_mood_name: rec.primary_mood_name,
                views_today: 0,
              }}
              note={rec.note}
            />
          ))}
        </div>
      ) : (
        <div className="no-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 py-2">
          {(items ?? []).map((item) => (
            <TitleCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
