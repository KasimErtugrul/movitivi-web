// Topluluk liste sayfaları için ortak bileşen: başlık + sayfalı kart ızgarası.
import Link from "next/link";
import { TitleCard } from "./TitleCard";
import { compactNumber } from "@/lib/community/format";
import type { TitleCardRow, ApprovedRecommendationRow } from "@/types/supabase";

const PAGE_SIZE = 24;

interface CommunityListProps {
  eyebrow: string;
  title: string;
  description?: string;
  currentPage: number;
  total: number;
  items: TitleCardRow[];
  basePath: string;
  recommendations?: ApprovedRecommendationRow[];
}

export function CommunityList({
  eyebrow,
  title,
  description,
  currentPage,
  total,
  items,
  basePath,
  recommendations,
}: CommunityListProps) {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          {eyebrow}
        </div>
        <h1 className="text-3xl font-black text-white sm:text-4xl">{title}</h1>
        <p className="text-sm text-zinc-400">
          {description ?? `${compactNumber(total)} içerik · sayfa ${currentPage}/${totalPages}`}
        </p>
      </div>

      {items.length === 0 && (recommendations?.length ?? 0) === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">
          Bu listede henüz içerik yok. İçerikler, kullanıcılar etkileşime geçtiğinde otomatik oluşur.
        </p>
      ) : recommendations ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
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
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((item) => (
            <TitleCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-3" aria-label="Sayfalama">
          {currentPage > 1 && (
            <Link
              href={`${basePath}?sayfa=${currentPage - 1}`}
              className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-amber-400/60"
            >
              ← Önceki
            </Link>
          )}
          <span className="text-sm text-zinc-500">
            {currentPage} / {totalPages}
          </span>
          {currentPage < totalPages && (
            <Link
              href={`${basePath}?sayfa=${currentPage + 1}`}
              className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-amber-400/60"
            >
              Sonraki →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

export const LIST_PAGE_SIZE = PAGE_SIZE;
