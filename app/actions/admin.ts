/* eslint-disable max-params */
// Admin Server Action'ları — HER BİRİ sunucuda role doğrular (Bölüm 4/3).
"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, getServerProfile } from "@/lib/supabase/server";
import { mapSupabaseError } from "@/lib/supabase/errors";
import { ensureTitleAction, type ActionResult } from "./titles";
import { fetchTmdb } from "@/lib/tmdb/client";

async function requireAdmin() {
  const { user, profile } = await getServerProfile();
  if (!user || profile?.role !== "admin") return null;
  return { user, supabase: await createSupabaseServerClient() };
}

// --- Tavsiye kuyruğu ---

export async function approveRecommendationAction(
  recommendationId: number,
  primaryMoodId: number | null,
  extraMoodIds: number[] = []
): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Bu işlem için admin yetkisi gerekli." };
  const { error } = await ctx.supabase.rpc("approve_recommendation", {
    p_recommendation_id: recommendationId,
    p_primary_mood_id: primaryMoodId,
    p_extra_mood_ids: extraMoodIds,
  });
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true, message: "Tavsiye onaylandı ve yayınlandı." };
}

export async function rejectRecommendationAction(
  recommendationId: number,
  reason?: string
): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Bu işlem için admin yetkisi gerekli." };
  const { error } = await ctx.supabase.rpc("reject_recommendation", {
    p_recommendation_id: recommendationId,
    p_reason: reason?.trim() || null,
  });
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  return { ok: true, message: "Tavsiye reddedildi." };
}

// --- Şikayetler ---

export async function hideCommentAction(commentId: number, hidden: boolean): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const { error } = await ctx.supabase
    .from("comments")
    .update({ is_hidden: hidden })
    .eq("id", commentId);
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  return { ok: true, message: hidden ? "Yorum gizlendi." : "Yorum görünür yapıldı." };
}

export async function pinCommentAction(commentId: number, pinned: boolean): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const { error } = await ctx.supabase
    .from("comments")
    .update({ is_pinned: pinned })
    .eq("id", commentId);
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  return { ok: true, message: pinned ? "Yorum sabitlendi." : "Sabitleme kaldırıldı." };
}

export async function resolveReportAction(
  reportId: number,
  status: "resolved" | "dismissed"
): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const { profile } = await getServerProfile();
  const { error } = await ctx.supabase
    .from("comment_reports")
    .update({
      status,
      resolved_by: profile?.id ?? null,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", reportId);
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  return { ok: true, message: "Şikayet güncellendi." };
}

// --- Editöryel seçkiler ---

export async function addCuratedPickAction(
  tmdbId: number,
  mediaType: "movie" | "tv",
  moodId: number | null,
  note: string | null,
  featured: boolean
): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };

  const ensured = await ensureTitleAction(tmdbId, mediaType);
  if (!ensured.ok || !ensured.data) return { ok: false, message: ensured.message };

  // Sıradaki position'ı hesapla.
  const { count } = await ctx.supabase
    .from("curated_picks")
    .select("id", { count: "exact", head: true });
  const { error } = await ctx.supabase.from("curated_picks").insert({
    title_id: ensured.data.titleId,
    mood_id: moodId,
    note: note?.trim() || null,
    featured,
    position: Number(count ?? 0) + 1,
    created_by: ctx.user.id,
  });
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true, message: "Seçki eklendi." };
}

export async function moveCuratedPickAction(pickId: number, direction: "up" | "down"): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const { data: pick } = await ctx.supabase
    .from("curated_picks")
    .select("id,position")
    .eq("id", pickId)
    .maybeSingle();
  const row = pick as { id: number; position: number } | null;
  if (!row) return { ok: false, message: "Seçki bulunamadı." };
  const delta = direction === "up" ? -1.5 : 1.5;
  const { error } = await ctx.supabase
    .from("curated_picks")
    .update({ position: row.position + delta })
    .eq("id", pickId);
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteCuratedPickAction(pickId: number): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const { error } = await ctx.supabase.from("curated_picks").delete().eq("id", pickId);
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true, message: "Seçki silindi." };
}

// --- Mod atama ---

export async function setTitlePrimaryMoodAction(titleId: number, moodId: number): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const { error } = await ctx.supabase.rpc("set_title_primary_mood", {
    p_title_id: titleId,
    p_mood_id: moodId,
  });
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  return { ok: true, message: "Ana mod güncellendi." };
}

export async function addTitleMoodAction(titleId: number, moodId: number, isPrimary = false): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const { error } = await ctx.supabase
    .from("title_moods")
    .insert({ title_id: titleId, mood_id: moodId, is_primary: isPrimary });
  if (error) {
    if (error.code === "23505") return { ok: false, message: "Bu mod zaten içeriğe atanmış." };
    return { ok: false, message: mapSupabaseError(error) };
  }
  revalidatePath("/admin");
  return { ok: true, message: "Mod eklendi." };
}

export async function removeTitleMoodAction(titleId: number, moodId: number): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const { error } = await ctx.supabase
    .from("title_moods")
    .delete()
    .eq("title_id", titleId)
    .eq("mood_id", moodId);
  if (error) return { ok: false, message: mapSupabaseError(error) };
  revalidatePath("/admin");
  return { ok: true, message: "Mod kaldırıldı." };
}

// --- İçerik arama (admin, TMDB sunucu çağrısı) ---

export async function adminSearchTitlesAction(q: string): Promise<ActionResult<
  { tmdb_id: number; media_type: "movie" | "tv"; title: string; year: number | null; poster_path: string | null }[]
>> {
  const ctx = await requireAdmin();
  if (!ctx) return { ok: false, message: "Admin yetkisi gerekli." };
  const query = q.trim();
  if (!query) return { ok: true, data: [] };
  try {
    const data = await fetchTmdb<{
      results: {
        id: number;
        media_type?: string;
        title?: string;
        name?: string;
        release_date?: string;
        first_air_date?: string;
        poster_path?: string | null;
      }[];
    }>(`/search/multi?query=${encodeURIComponent(query)}&include_adult=false`, {
      language: "tr-TR",
      revalidate: 300,
    });
    const items = (data.results ?? [])
      .filter((r) => r.media_type === "movie" || r.media_type === "tv")
      .filter((r) => (r.title || r.name) && (r.release_date || r.first_air_date || r.poster_path))
      .slice(0, 8)
      .map((r) => ({
        tmdb_id: r.id,
        media_type: (r.media_type === "tv" ? "tv" : "movie") as "movie" | "tv",
        title: r.title || r.name || "",
        year: Number((r.release_date || r.first_air_date || "").slice(0, 4)) || null,
        poster_path: r.poster_path ?? null,
      }));
    return { ok: true, data: items };
  } catch {
    return { ok: false, message: "TMDB arama başarısız." };
  }
}
