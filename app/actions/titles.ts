// TMDB'den doğrulanmış başlık bilgisiyle içerik kaydı (Bölüm 4/1 güvenlik kuralı).
// İstemci yalnızca tmdb_id + media_type gönderir; başlık/yıl/afiş SUNUCUDA çekilir.
"use server";

import { fetchTmdb } from "@/lib/tmdb/client";
import { createSupabaseServerClient, getServerUser } from "@/lib/supabase/server";
import { mapSupabaseError } from "@/lib/supabase/errors";

export interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  data?: T;
}

interface TmdbTitleInfo {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
}

async function fetchVerifiedTitle(tmdbId: number, mediaType: "movie" | "tv") {
  const info = await fetchTmdb<TmdbTitleInfo>(
    `/${mediaType}/${String(tmdbId)}`,
    { revalidate: 86400 }
  );
  const title = info.title || info.name;
  if (!title) throw new Error("İçerik TMDB'de bulunamadı.");
  const yearStr = info.release_date || info.first_air_date || "";
  const year = yearStr ? Number(yearStr.slice(0, 4)) : null;
  return {
    tmdb_id: tmdbId,
    media_type: mediaType,
    title,
    original_title: info.original_title || info.original_name || null,
    year: year && Number.isFinite(year) ? year : null,
    poster_path: info.poster_path ?? null,
  };
}

/** TMDB doğrulamalı ensure_title. Giriş gerekli. */
export async function ensureTitleAction(
  tmdbId: number,
  mediaType: "movie" | "tv"
): Promise<ActionResult<{ titleId: number }>> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Bu işlem için giriş yapmalısın." };

  try {
    const verified = await fetchVerifiedTitle(tmdbId, mediaType);
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("ensure_title", {
      p_tmdb_id: verified.tmdb_id,
      p_media_type: mediaType,
      p_title: verified.title,
      p_original_title: verified.original_title,
      p_year: verified.year,
      p_poster_path: verified.poster_path,
    });
    if (error) return { ok: false, message: mapSupabaseError(error) };
    return { ok: true, data: { titleId: Number(data) } };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "İçerik doğrulanamadı." };
  }
}

/** Beğen / İzledim / Sonra İzle — tek satır upsert (Bölüm 5 kalıbı). */
export async function toggleUserTitleAction(
  tmdbId: number,
  mediaType: "movie" | "tv",
  field: "liked" | "watched" | "in_watchlist"
): Promise<ActionResult<{ titleId: number; value: boolean }>> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Bu işlem için giriş yapmalısın." };

  try {
    const verified = await fetchVerifiedTitle(tmdbId, mediaType);
    const supabase = await createSupabaseServerClient();
    const { data: rpcId, error } = await supabase.rpc("ensure_title", {
      p_tmdb_id: verified.tmdb_id,
      p_media_type: mediaType,
      p_title: verified.title,
      p_original_title: verified.original_title,
      p_year: verified.year,
      p_poster_path: verified.poster_path,
    });
    if (error) return { ok: false, message: mapSupabaseError(error) };
    const titleId = Number(rpcId);

    // Mevcut satırı oku (kendi satırımız — RLS izin verir).
    const { data: existing } = await supabase
      .from("user_titles")
      .select("liked,watched,in_watchlist")
      .eq("user_id", user.id)
      .eq("title_id", titleId)
      .maybeSingle();

    const current = {
      liked: (existing as { liked: boolean } | null)?.liked ?? false,
      watched: (existing as { watched: boolean } | null)?.watched ?? false,
      in_watchlist: (existing as { in_watchlist: boolean } | null)?.in_watchlist ?? false,
    };
    const nextValue = !current[field];
    const patch = { ...current, [field]: nextValue };

    const { error: upsertError } = await supabase.from("user_titles").upsert(
      {
        user_id: user.id,
        title_id: titleId,
        liked: patch.liked,
        watched: patch.watched,
        in_watchlist: patch.in_watchlist,
      },
      { onConflict: "user_id,title_id" }
    );
    if (upsertError) return { ok: false, message: mapSupabaseError(upsertError) };
    return { ok: true, data: { titleId, value: nextValue } };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "İşlem tamamlanamadı." };
  }
}

/** Kullanıcının bir içeriğe ilişkin işaretlerini getirir (detay sayfası buton durumu). */
export async function getMyTitleFlagsAction(
  tmdbId: number,
  mediaType: "movie" | "tv"
): Promise<ActionResult<{ liked: boolean; watched: boolean; in_watchlist: boolean; titleId: number | null }>> {
  const user = await getServerUser();
  if (!user) return { ok: false };
  const supabase = await createSupabaseServerClient();
  const { data: title } = await supabase
    .from("titles")
    .select("id")
    .eq("tmdb_id", tmdbId)
    .eq("media_type", mediaType)
    .maybeSingle();
  if (!title) {
    return { ok: true, data: { liked: false, watched: false, in_watchlist: false, titleId: null } };
  }
  const { data: row } = await supabase
    .from("user_titles")
    .select("liked,watched,in_watchlist")
    .eq("user_id", user.id)
    .eq("title_id", (title as { id: number }).id)
    .maybeSingle();
  const rowObj = row as { liked: boolean; watched: boolean; in_watchlist: boolean } | null;
  return {
    ok: true,
    data: {
      liked: rowObj?.liked ?? false,
      watched: rowObj?.watched ?? false,
      in_watchlist: rowObj?.in_watchlist ?? false,
      titleId: (title as { id: number }).id,
    },
  };
}
