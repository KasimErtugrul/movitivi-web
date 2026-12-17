/* eslint-disable max-params */
// Herkese açık topluluk okumaları — çerezsiz public client ile (ISR uyumlu).
import type { TitleCardRow, MoodRow, ApprovedRecommendationRow, CommentRow, TopCommenterRow } from "@/types/supabase";
import { createSupabasePublicClient, SUPABASE_READY } from "@/lib/supabase/public";

export const COMMUNITY_REVALIDATE = 180; // sn — ana sayfa ve listeler için

const CARD_COLS =
  "id,tmdb_id,media_type,title,original_title,year,poster_path,view_count,comment_count,like_count,watched_count,watchlist_count,created_at,primary_mood_slug,primary_mood_name,views_today";

/** titles TABLOSUNDA gerçekten var olan kolonlar (primary_mood_* ve views_today yalnızca v_title_cards view'ında var). */
const TITLE_TABLE_COLS =
  "id,tmdb_id,media_type,title,original_title,year,poster_path,view_count,comment_count,like_count,watched_count,watchlist_count,created_at";

/** Anahtar yoksa/Supabase erişilemezse boş veri döner; sayfa yine render olur. */
export async function getCommunityRows(
  view: "v_title_cards" | "v_approved_recommendations",
  order: string,
  limit: number,
  offset = 0,
  ascending = false
): Promise<{ items: (TitleCardRow | ApprovedRecommendationRow)[]; total: number }> {
  if (!SUPABASE_READY) return { items: [], total: 0 };
  const supabase = createSupabasePublicClient()!;
  const { data, error, count } = await supabase
    .from(view)
    .select("*", { count: "exact" })
    .order(order, { ascending })
    .range(offset, offset + limit - 1);
  if (error) return { items: [], total: 0 };
  return { items: (data ?? []) as (TitleCardRow | ApprovedRecommendationRow)[], total: count ?? 0 };
}

export async function getTitleCardsBy(order: string, limit: number, offset = 0, ascending = false) {
  const { items, total } = await getCommunityRows("v_title_cards", order, limit, offset, ascending);
  return { items: items as TitleCardRow[], total };
}

export async function getApprovedRecommendations(limit: number, offset = 0) {
  const { items, total } = await getCommunityRows("v_approved_recommendations", "reviewed_at", limit, offset);
  return { items: items as ApprovedRecommendationRow[], total };
}

export async function getFeaturedMoods(): Promise<MoodRow[]> {
  if (!SUPABASE_READY) return [];
  const supabase = createSupabasePublicClient()!;
  const { data } = await supabase
    .from("moods")
    .select("id,slug,name,kind,description,emoji,color,sort_order,is_featured")
    .eq("is_featured", true)
    .order("sort_order");
  return (data ?? []) as MoodRow[];
}

export async function getAllMoods(): Promise<MoodRow[]> {
  if (!SUPABASE_READY) return [];
  const supabase = createSupabasePublicClient()!;
  const { data } = await supabase
    .from("moods")
    .select("id,slug,name,kind,description,emoji,color,sort_order,is_featured")
    .order("sort_order");
  return (data ?? []) as MoodRow[];
}

export async function getMoodBySlug(slug: string): Promise<MoodRow | null> {
  if (!SUPABASE_READY) return null;
  const supabase = createSupabasePublicClient()!;
  const { data } = await supabase
    .from("moods")
    .select("id,slug,name,kind,description,emoji,color,sort_order,is_featured")
    .eq("slug", slug)
    .maybeSingle();
  return (data as MoodRow) ?? null;
}

/** Bir moda ait içerikler (title_moods üzerinden).
 * NOT: Tek sorguda `title_moods` üzerinden `titles.created_at` ile sıralama yapılamaz —
 * PostgREST gömülü kolonla sıralamayı desteklemez ve `order=titles.created_at.desc`
 * "column does not exist" hatası verir. Bu yüzden iki adımda çözülür:
 * 1) moda bağlı title_id'ler (tek seviyeli gömülü filtre — destekleniyor),
 * 2) titles tablosu üzerinde güvenli sıralama + sayfalama + exact count.
 */
export async function getTitleCardsByMood(slug: string, limit: number, offset = 0) {
  if (!SUPABASE_READY) return { items: [] as TitleCardRow[], total: 0 };
  const supabase = createSupabasePublicClient()!;

  // 1) Moda bağlı title_id'ler + mod adı (tek seviyeli gömülü filtre).
  const { data: links, error: linkError } = await supabase
    .from("title_moods")
    .select("title_id, moods(slug,name)")
    .eq("moods.slug", slug);
  if (linkError) return { items: [] as TitleCardRow[], total: 0 };

  const moodByTitle = new Map<number, { slug: string; name: string }>();
  for (const link of links ?? []) {
    const row = link as unknown as { title_id: number; moods: { slug: string; name: string } | null };
    if (row?.title_id && row.moods?.slug) {
      moodByTitle.set(row.title_id, { slug: row.moods.slug, name: row.moods.name });
    }
  }
  const titleIds = [...moodByTitle.keys()];
  if (titleIds.length === 0) return { items: [] as TitleCardRow[], total: 0 };

  // 2) Kart verisi — titles tablosunda sıralama/sayfalama güvenli; exact count tüm eşleşmeleri sayar.
  const { data, error, count } = await supabase
    .from("titles")
    .select(TITLE_TABLE_COLS, { count: "exact" })
    .in("id", titleIds)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) return { items: [] as TitleCardRow[], total: 0 };

  const items = (data ?? []).map((row) => {
    const t = row as unknown as Omit<
      TitleCardRow,
      "primary_mood_slug" | "primary_mood_name" | "views_today"
    >;
    const mood = moodByTitle.get(t.id) ?? null;
    return {
      ...t,
      primary_mood_slug: mood?.slug ?? null,
      primary_mood_name: mood?.name ?? null,
      views_today: 0,
    } as unknown as TitleCardRow;
  });

  return { items, total: count ?? 0 };
}

/** Editöryel satır: bir moda ait curated_picks. */
export async function getCuratedPicksByMood(slug: string, limit = 12) {
  if (!SUPABASE_READY) return [];
  const supabase = createSupabasePublicClient()!;
  const { data } = await supabase
    .from("curated_picks")
    .select(
      `position,note,featured,
       titles(${CARD_COLS.replace("primary_mood_slug,primary_mood_name,views_today", "")}),
       moods(slug,name)`
    )
    .eq("moods.slug", slug)
    .order("position")
    .limit(limit);
  return (data ?? []) as unknown as {
    position: number;
    note: string | null;
    featured: boolean;
    titles: Omit<TitleCardRow, "primary_mood_slug" | "primary_mood_name" | "views_today">;
    moods: { slug: string; name: string };
  }[];
}

export interface FeaturedPickRow {
  note: string | null;
  titles: { id: number; tmdb_id: number; media_type: string; title: string; year: number | null; poster_path: string | null; like_count: number; comment_count: number };
  moods: { slug: string; name: string; emoji: string | null };
}

/** Öne çıkan (featured) seçki — ana sayfa üstü. */
export async function getFeaturedPick() {
  if (!SUPABASE_READY) return null;
  const supabase = createSupabasePublicClient()!;
  const { data } = await supabase
    .from("curated_picks")
    .select(
      `position,note,featured,
       titles(${CARD_COLS.replace("primary_mood_slug,primary_mood_name,views_today", "")}),
       moods(slug,name,emoji)`
    )
    .eq("featured", true)
    .order("position")
    .limit(1);
  const rows = (data ?? []) as unknown as FeaturedPickRow[];
  return rows[0] ?? null;
}

/** Site geneli yorum duvarı (title_id null). */
export async function getSiteWall(limit = 30): Promise<CommentRow[]> {
  if (!SUPABASE_READY) return [];
  const supabase = createSupabasePublicClient()!;
  const { data } = await supabase
    .from("v_comments")
    .select("*")
    .is("title_id", null)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as CommentRow[];
}

/** En aktif üyeler. */
export async function getTopCommenters(period: "month" | "year" | "all", limit = 10): Promise<TopCommenterRow[]> {
  if (!SUPABASE_READY) return [];
  const supabase = createSupabasePublicClient()!;
  const { data, error } = await supabase.rpc("top_commenters", { p_period: period, p_limit: limit });
  if (error) return [];
  return (data ?? []) as TopCommenterRow[];
}

/** İçerik detay: sistemdeki karşılığı (yoksa null). */
export async function findCommunityTitle(tmdbId: number, mediaType: "movie" | "tv") {
  if (!SUPABASE_READY) return null;
  const supabase = createSupabasePublicClient()!;
  const { data } = await supabase
    .from("titles")
    .select("id,tmdb_id,media_type,title,year,poster_path,view_count,comment_count,like_count,watched_count,watchlist_count,created_at")
    .eq("tmdb_id", tmdbId)
    .eq("media_type", mediaType)
    .maybeSingle();
  return (data as { id: number; view_count: number; comment_count: number; like_count: number; watched_count: number; watchlist_count: number } | null) ?? null;
}

/** İçeriğin mod etiketleri. */
export async function getTitleMoods(titleId: number): Promise<{ slug: string; name: string; is_primary: boolean }[]> {
  if (!SUPABASE_READY || !titleId) return [];
  const supabase = createSupabasePublicClient()!;
  const { data } = await supabase
    .from("title_moods")
    .select("is_primary, moods(slug,name)")
    .eq("title_id", titleId);
  return (data ?? []).map((r) => {
    const row = r as unknown as { is_primary: boolean; moods: { slug: string; name: string } };
    return { slug: row.moods.slug, name: row.moods.name, is_primary: row.is_primary };
  });
}
