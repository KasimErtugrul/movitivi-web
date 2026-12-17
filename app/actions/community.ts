/* eslint-disable complexity */
// Yorum, beğeni, şikayet ve tavsiye Server Action'ları.
"use server";

import { revalidatePath } from "next/cache";
import { getServerUser } from "@/lib/supabase/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapSupabaseError } from "@/lib/supabase/errors";
import type { ActionResult } from "./titles";
import type { CommentRow } from "@/types/supabase";

// --- Yorumlar ---

export async function postCommentAction(
  body: string,
  titleId: number | null,
  parentId: number | null = null
): Promise<ActionResult<CommentRow>> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Yorum yapmak için giriş yapmalısın." };

  const trimmed = body.trim();
  if (!trimmed) return { ok: false, message: "Yorum boş olamaz." };
  if (trimmed.length > 2000) return { ok: false, message: "Yorum en fazla 2000 karakter olabilir." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("comments")
    .insert({
      user_id: user.id,
      body: trimmed,
      title_id: titleId,
      parent_id: parentId,
    })
    .select("id,title_id,user_id,parent_id,body,is_hidden,is_pinned,like_count,created_at")
    .single();
  if (error) {
    return { ok: false, message: mapSupabaseError(error) };
  }

  // Yorumun kendi profil bilgisiyle birlikte dönmek için v_comments'ten al.
  const { data: enriched } = await supabase
    .from("v_comments")
    .select("*")
    .eq("id", (data as { id: number }).id)
    .maybeSingle();

  revalidatePath("/");
  return { ok: true, data: enriched as CommentRow };
}

export async function deleteCommentAction(commentId: number): Promise<ActionResult> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Giriş gerekli." };
  const supabase = await createSupabaseServerClient();

  // Kendi yorumunu sil (RLS yine de kontrol eder).
  const { data: existing } = await supabase
    .from("comments")
    .select("id, user_id, parent_id")
    .eq("id", commentId)
    .maybeSingle();
  const row = existing as { id: number; user_id: string | null; parent_id: number | null } | null;
  if (!row) return { ok: false, message: "Yorum bulunamadı." };
  if (row.user_id !== user.id) return { ok: false, message: "Sadece kendi yorumunu silebilirsin." };

  // Cevap varsa önce onları sil (tek seviye cevap).
  if (row.parent_id === null) {
    await supabase.from("comments").delete().eq("parent_id", commentId);
  }
  const { error } = await supabase.from("comments").delete().eq("id", commentId);
  if (error) return { ok: false, message: mapSupabaseError(error) };

  revalidatePath("/");
  return { ok: true };
}

export async function likeCommentAction(
  commentId: number,
  like: boolean
): Promise<ActionResult<{ likeCount: number }>> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Beğenmek için giriş yapmalısın." };
  const supabase = await createSupabaseServerClient();

  if (like) {
    const { error } = await supabase
      .from("comment_likes")
      .insert({ comment_id: commentId, user_id: user.id });
    if (error) {
      if (error.code === "23505") {
        return { ok: false, message: "Bu yorumu zaten beğenmişsin." };
      }
      return { ok: false, message: mapSupabaseError(error) };
    }
  } else {
    const { error } = await supabase
      .from("comment_likes")
      .delete()
      .eq("comment_id", commentId)
      .eq("user_id", user.id);
    if (error) return { ok: false, message: mapSupabaseError(error) };
  }

  // Güncel sayıyı v_comments'ten al.
  const { data: row } = await supabase
    .from("v_comments")
    .select("like_count")
    .eq("id", commentId)
    .maybeSingle();
  return {
    ok: true,
    data: { likeCount: (row as { like_count: number } | null)?.like_count ?? 0 },
  };
}

export async function reportCommentAction(
  commentId: number,
  reason: string,
  details?: string
): Promise<ActionResult> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Şikayet için giriş yapmalısın." };
  const validReasons = ["spam", "hakaret", "kisisel_veri", "telif", "diger"];
  if (!validReasons.includes(reason)) return { ok: false, message: "Geçersiz şikayet nedeni." };
  if (details && details.length > 1000) return { ok: false, message: "Açıklama en fazla 1000 karakter olabilir." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("comment_reports").insert({
    comment_id: commentId,
    reporter_id: user.id,
    reason: reason as "spam" | "hakaret" | "kisisel_veri" | "telif" | "diger",
    details: details?.trim() || null,
  });
  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "Bu yorumu zaten şikayet etmişsin." };
    }
    return { ok: false, message: mapSupabaseError(error) };
  }
  return { ok: true, message: "Şikayetin moderasyon ekibine iletildi. Teşekkürler!" };
}

// --- Tavsiye ---

export interface SubmitRecommendationArgs {
  tmdbId: number;
  mediaType: "movie" | "tv";
  note?: string;
  suggestedMoodId?: number | null;
}

export async function submitRecommendationAction(
  args: SubmitRecommendationArgs
): Promise<ActionResult<{ recommendationId: number }>> {
  const user = await getServerUser();
  if (!user) return { ok: false, message: "Tavsiye göndermek için giriş yapmalısın." };

  const note = args.note?.trim() ?? "";
  if (note.length > 1000) return { ok: false, message: "Tavsiye notu en fazla 1000 karakter olabilir." };

  // GÜVENLİK: başlık bilgisi TMDB'den sunucuda doğrulanır (Bölüm 4/1).
  try {
    const { fetchTmdb } = await import("@/lib/tmdb/client");
    const info = await fetchTmdb<{
      title?: string;
      name?: string;
      original_title?: string;
      original_name?: string;
      release_date?: string;
      first_air_date?: string;
      poster_path?: string | null;
    }>(`/${args.mediaType}/${String(args.tmdbId)}`, { revalidate: 86400 });
    const title = info.title || info.name;
    if (!title) return { ok: false, message: "İçerik TMDB'de bulunamadı." };
    const yearStr = info.release_date || info.first_air_date || "";
    const year = yearStr ? Number(yearStr.slice(0, 4)) : null;

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("submit_recommendation", {
      p_tmdb_id: args.tmdbId,
      p_media_type: args.mediaType,
      p_title: title,
      p_original_title: info.original_title || info.original_name || null,
      p_year: year && Number.isFinite(year) ? year : null,
      p_poster_path: info.poster_path ?? null,
      p_note: note || null,
      p_suggested_mood_id: args.suggestedMoodId ?? null,
    });
    if (error) return { ok: false, message: mapSupabaseError(error) };
    return { ok: true, data: { recommendationId: Number(data) } };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error && e.message.includes("başarısız")
        ? "İçerik TMDB'de bulunamadı."
        : (e instanceof Error ? e.message : "Tavsiye gönderilemedi."),
    };
  }
}
