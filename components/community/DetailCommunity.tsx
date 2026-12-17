/* eslint-disable max-lines, max-lines-per-function, react-hooks/set-state-in-effect */
"use client";

// Detay sayfasının topluluk katmanı: istatistikler, Beğen/İzledim/Sonra İzle,
// tek seviyeli yorumlar, şikayet, tavsiye. Tüm veri istemcide yüklenir —
// TMDB sayfasının render yapısı bozulmaz, sayfa dinamikleşmez.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { SUPABASE_READY } from "@/lib/supabase/public";
import {
  ensureTitleAction,
  toggleUserTitleAction,
  getMyTitleFlagsAction,
} from "@/app/actions/titles";
import {
  postCommentAction,
  deleteCommentAction,
  likeCommentAction,
  reportCommentAction,
  submitRecommendationAction,
} from "@/app/actions/community";
import { CommentItem } from "./CommentItem";
import { compactNumber, REPORT_REASONS } from "@/lib/community/format";
import type { CommentRow, MoodRow } from "@/types/supabase";

interface DetailCommunityProps {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
}

interface TitleInfo {
  id: number;
  title: string;
  view_count: number;
  comment_count: number;
  like_count: number;
  watched_count: number;
  watchlist_count: number;
}

type Flags = { liked: boolean; watched: boolean; in_watchlist: boolean };

const EMPTY_FLAGS: Flags = { liked: false, watched: false, in_watchlist: false };

export function DetailCommunity({ tmdbId, mediaType, title }: DetailCommunityProps) {
  const [titleInfo, setTitleInfo] = useState<TitleInfo | null>(null);
  const [moodTags, setMoodTags] = useState<{ slug: string; name: string; is_primary: boolean }[]>([]);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [flags, setFlags] = useState<Flags>(EMPTY_FLAGS);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [moods, setMoods] = useState<MoodRow[]>([]);
  const [viewTracked, setViewTracked] = useState(false);
  const [loginHint, setLoginHint] = useState<string | null>(null);

  // --- veri yüklemeleri ---
  const loadComments = useCallback(async (titleId: number | null) => {
    if (!titleId) return setComments([]);
    const supabase = SUPABASE_READY ? createSupabasePublicClient() : null;
    if (!supabase) return;
    const { data } = await supabase
      .from("v_comments")
      .select("*")
      .eq("title_id", titleId)
      .order("created_at", { ascending: true })
      .limit(200);
    setComments((data ?? []) as CommentRow[]);
  }, []);

  useEffect(() => {
    if (!SUPABASE_READY) return;
    const supabase = createSupabaseBrowserClient();

    const syncUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserId(user?.id ?? null);
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();
        setIsAdmin((profile as { role: string } | null)?.role === "admin");
        const flagsRes = await getMyTitleFlagsAction(tmdbId, mediaType);
        if (flagsRes.ok && flagsRes.data) {
          setFlags({
            liked: flagsRes.data.liked,
            watched: flagsRes.data.watched,
            in_watchlist: flagsRes.data.in_watchlist,
          });
        }
      } else {
        setIsAdmin(false);
        setFlags(EMPTY_FLAGS);
      }
    };

    // titles kaydı + modlar + yorumlar
    const loadPublic = async () => {
      const pub = createSupabasePublicClient()!;
      const { data: t } = await pub
        .from("titles")
        .select("id,title,view_count,comment_count,like_count,watched_count,watchlist_count")
        .eq("tmdb_id", tmdbId)
        .eq("media_type", mediaType)
        .maybeSingle();
      if (t) {
        const info = t as unknown as TitleInfo;
        setTitleInfo(info);
        void loadComments(info.id);

        const { data: tm } = await pub
          .from("title_moods")
          .select("is_primary, moods(slug,name)")
          .eq("title_id", info.id);
        setMoodTags(
          (tm ?? []).map((r: unknown) => {
            const row = r as { is_primary: boolean; moods: { slug: string; name: string } };
            return { slug: row.moods?.slug ?? "", name: row.moods?.name ?? "", is_primary: row.is_primary };
          })
        );
      }
      const { data: moodRows } = await pub
        .from("moods")
        .select("id,slug,name,kind,description,emoji,color,sort_order,is_featured")
        .eq("kind", "mood")
        .order("sort_order");
      setMoods((moodRows ?? []) as MoodRow[]);
    };

    void loadPublic();
    void syncUser();
    const { data } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => void syncUser(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [tmdbId, mediaType, loadComments]);

  // --- görüntülenme: oturum başına bir kez, fire-and-forget ---
  useEffect(() => {
    if (!titleInfo || viewTracked) return;
    const key = `viewed-${mediaType}-${tmdbId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      return; // sessionStorage yoksa sayılmaz
    }
    setViewTracked(true);
    const supabase = createSupabaseBrowserClient();
    void (async () => {
      try {
        const { error } = await supabase.rpc("increment_view", { p_title_id: titleInfo.id });
        if (!error) {
          setTitleInfo((prev) =>
            prev ? { ...prev, view_count: prev.view_count + 1 } : prev
          );
        }
      } catch {
        // fire-and-forget: hata yutulsun
      }
    })();
  }, [titleInfo, viewTracked, tmdbId, mediaType]);

  const toggle = async (field: "liked" | "watched" | "in_watchlist") => {
    if (!userId) {
      setLoginHint("Bu butonları kullanmak için giriş yapmalısın.");
      return;
    }
    setLoginHint(null);
    // İyimser güncelleme
    setFlags((prev) => ({ ...prev, [field]: !prev[field] }));
    setTitleInfo((prev) => {
      if (!prev) return prev;
      const countKey =
        field === "liked" ? "like_count" : field === "watched" ? "watched_count" : "watchlist_count";
      return { ...prev, [countKey]: prev[countKey] + (flags[field] ? -1 : 1) };
    });
    const res = await toggleUserTitleAction(tmdbId, mediaType, field);
    if (!res.ok) {
      // geri al
      setFlags((prev) => ({ ...prev, [field]: !prev[field] }));
      setLoginHint(res.message ?? "İşlem başarısız.");
    }
  };

  // --- yorumlar: ana + cevap gruplama ---
  const grouped = useMemo(() => {
    const parents = comments.filter((c) => c.parent_id === null);
    return parents.map((p) => ({
      parent: p,
      replies: comments.filter((c) => c.parent_id === p.id),
    }));
  }, [comments]);

  const afterCommentChange = useCallback(async () => {
    // Yorum sonrası title'ın comment_count'ı DB trigger'ıyla güncellenir; tazele.
    if (titleInfo) {
      const pub = createSupabasePublicClient();
      if (pub) {
        const { data: t } = await pub
          .from("titles")
          .select("id,title,view_count,comment_count,like_count,watched_count,watchlist_count")
          .eq("id", titleInfo.id)
          .maybeSingle();
        if (t) setTitleInfo(t as unknown as TitleInfo);
      }
    }
    await loadComments(titleInfo?.id ?? null);
  }, [titleInfo, loadComments]);

  const postComment = async (body: string, parentId: number | null = null) => {
    if (!userId) {
      setLoginHint("Yorum yapmak için giriş yapmalısın.");
      return false;
    }
    let titleId = titleInfo?.id ?? null;
    if (!titleId) {
      // İçerik sistemde yoksa ilk etkileşimde TMDB doğrulamalı kayıt açılır.
      const ensured = await ensureTitleAction(tmdbId, mediaType);
      if (!ensured.ok || !ensured.data) {
        setLoginHint(ensured.message ?? "İçerik kaydı oluşturulamadı.");
        return false;
      }
      titleId = ensured.data.titleId;
    }
    const res = await postCommentAction(body, titleId, parentId);
    if (!res.ok) {
      setLoginHint(res.message ?? "Yorum gönderilemedi.");
      return false;
    }
    await afterCommentChange();
    return true;
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-8">
      <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        Topluluk
      </div>

      {/* İstatistik + mod etiketleri */}
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {titleInfo ? (
          <>
            <Stat label="görüntülenme" value={compactNumber(titleInfo.view_count)} />
            {titleInfo.view_count > 0 && (
              <span className="text-xs text-zinc-500">(bugün {compactNumber(0)} — günlük sayaç RPC ile)</span>
            )}
            <Stat label="beğeni" value={compactNumber(titleInfo.like_count)} />
            <Stat label="izlendi" value={compactNumber(titleInfo.watched_count)} />
            <Stat label="izleme listesi" value={compactNumber(titleInfo.watchlist_count)} />
            <Stat label="yorum" value={compactNumber(titleInfo.comment_count)} />
          </>
        ) : (
          <p className="text-sm text-zinc-500">
            Bu içerik topluluk sistemine henüz eklenmedi — ilk etkileşimde otomatik kaydedilir.
          </p>
        )}
        {moodTags.map((tag) => (
          <Link
            key={tag.slug}
            href={`/mod/${tag.slug}`}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              tag.is_primary
                ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
                : "border border-white/15 bg-white/5 text-zinc-200 hover:text-amber-300"
            }`}
          >
            {tag.name}
          </Link>
        ))}
      </div>

      {/* Aksiyon butonları */}
      <div className="mt-5 flex flex-wrap gap-2.5">
        <ActionButton active={flags.liked} onClick={() => toggle("liked")}>
          {flags.liked ? "❤ Beğendin" : "🤍 Beğen"}
        </ActionButton>
        <ActionButton active={flags.watched} onClick={() => toggle("watched")}>
          {flags.watched ? "✓ İzledin" : "👁 İzledim"}
        </ActionButton>
        <ActionButton active={flags.in_watchlist} onClick={() => toggle("in_watchlist")}>
          {flags.in_watchlist ? "✓ Listende" : "+ Sonra İzle"}
        </ActionButton>
        <RecommendButton title={title} tmdbId={tmdbId} mediaType={mediaType} moods={moods} onDone={() => setLoginHint("Tavsiyen incelemeye alındı, onaylanırsa Sizden! bölümünde yayınlanır.")} />
      </div>
      {loginHint && (
        <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-200">
          {loginHint}
        </p>
      )}

      {/* Yorumlar */}
      <div className="mt-8 border-t border-white/10 pt-6">
        <CommentThread
          grouped={grouped}
          userId={userId}
          isAdmin={isAdmin}
          onPost={postComment}
          onRefresh={afterCommentChange}
        />
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
      <b className="text-zinc-100">{value}</b> {label}
    </span>
  );
}

function ActionButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold transition ${
        active
          ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
          : "border border-white/15 bg-white/5 text-zinc-200 hover:border-amber-400/60 hover:text-amber-300"
      }`}
    >
      {children}
    </button>
  );
}

// --- Tavsiye butonu + form ---
function RecommendButton({
  title,
  tmdbId,
  mediaType,
  moods,
  onDone,
}: {
  title: string;
  tmdbId: number;
  mediaType: "movie" | "tv";
  moods: MoodRow[];
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [moodId, setMoodId] = useState<string>("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setSending(true);
    setError(null);
    const res = await submitRecommendationAction({
      tmdbId,
      mediaType,
      note,
      suggestedMoodId: moodId ? Number(moodId) : null,
    });
    setSending(false);
    if (!res.ok) {
      setError(res.message ?? "Tavsiye gönderilemedi.");
      return;
    }
    setOpen(false);
    setNote("");
    onDone();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-full border border-emerald-400/40 bg-emerald-400/15 px-4 py-2 text-sm font-bold text-emerald-300 transition hover:bg-emerald-400 hover:text-zinc-950"
      >
        ⭐ Tavsiye Et
      </button>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg space-y-4 rounded-3xl border border-white/10 bg-[#101014] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">Tavsiye Gönder</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer text-zinc-400 hover:text-white"
                aria-label="Kapat"
              >
                ✕
              </button>
            </div>
            <p className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-200">
              {title}
            </p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="Neden herkesin izlemesi gerek? (en fazla 1000 karakter)"
              className="w-full resize-y rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
            />
            <select
              value={moodId}
              onChange={(e) => setMoodId(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 focus:border-amber-400/60 focus:outline-none"
            >
              <option value="">Mod önerisi (isteğe bağlı)</option>
              {moods.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#101014]">
                  {m.name}
                </option>
              ))}
            </select>
            {error && <p className="text-sm text-rose-300">{error}</p>}
            <button
              type="button"
              onClick={submit}
              disabled={sending}
              className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-extrabold text-zinc-950 disabled:opacity-50"
            >
              {sending ? "Gönderiliyor…" : "İncelemeye Gönder"}
            </button>
            <p className="text-[11px] text-zinc-500">
              Tavsiyen admin onayından sonra “Sizden!” bölümünde kullanıcı adınla yayınlanır.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

// --- Yorum dizisi ---
function CommentThread({
  grouped,
  userId,
  isAdmin,
  onPost,
  onRefresh,
}: {
  grouped: { parent: CommentRow; replies: CommentRow[] }[];
  userId: string | null;
  isAdmin: boolean;
  onPost: (body: string, parentId: number | null) => Promise<boolean>;
  onRefresh: () => Promise<void>;
}) {
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const likeComment = async (comment: CommentRow) => {
    if (!userId) {
      setError("Beğenmek için giriş yapmalısın.");
      return;
    }
    const res = await likeCommentAction(comment.id, !comment.liked_by_me);
    if (res.ok) await onRefresh();
    else setError(res.message ?? null);
  };

  const reportComment = async (comment: CommentRow) => {
    if (!userId) {
      setError("Şikayet için giriş yapmalısın.");
      return;
    }
    const reason = window.prompt(
      "Şikayet nedeni:\n" + REPORT_REASONS.map((r, i) => `${i + 1}. ${r.label}`).join("\n") + "\n\nNumarayı yaz (boş bırakıp iptal):"
    );
    if (!reason?.trim()) return;
    const selected = REPORT_REASONS[parseInt(reason, 10) - 1]?.value;
    if (!selected) {
      setError("Geçersiz seçim.");
      return;
    }
    const res = await reportCommentAction(comment.id, selected);
    if (res.ok) setError(null);
    else setError(res.message ?? null);
  };

  const removeComment = async (comment: CommentRow) => {
    const res = await deleteCommentAction(comment.id);
    if (res.ok) await onRefresh();
    else setError(res.message ?? null);
  };

  const visible = grouped.filter((g) => !g.parent.is_hidden || isAdmin || g.parent.user_id === userId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black text-white">Yorumlar</h3>
        <span className="text-xs text-zinc-500">Cevaplar tek seviyeli — cevaba cevap yazılamaz.</span>
      </div>

      {/* Yorum yaz */}
      {userId ? (
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Bu film/dizi hakkında ne düşünüyorsun? (spoiler yok!)"
            className="w-full resize-y rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={async () => {
                setSending(true);
                const ok = await onPost(body, null);
                setSending(false);
                if (ok) setBody("");
              }}
              disabled={sending || !body.trim()}
              className="cursor-pointer rounded-full bg-amber-400 px-5 py-2 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sending ? "Gönderiliyor…" : "Yorum Yap"}
            </button>
          </div>
        </div>
      ) : (
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
          <Link href="/giris" className="font-semibold text-amber-300 hover:underline">
            Giriş yap
          </Link>{" "}
          — yorum yazmak, beğenmek ve tavsiye göndermek için.
        </p>
      )}

      {error && <p className="text-sm text-rose-300">{error}</p>}

      {visible.length === 0 && (
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">
          Henüz yorum yok. İlk yorumu sen yaz!
        </p>
      )}

      {visible.map(({ parent, replies }) => (
        <div key={parent.id} className="space-y-2">
          <CommentItem comment={parent}>
            <button type="button" onClick={() => likeComment(parent)} className="cursor-pointer transition hover:text-amber-300">
              {parent.liked_by_me ? "❤" : "🤍"} {parent.like_count}
            </button>
            {userId && (
              <button
                type="button"
                onClick={() => {
                  setReplyTo(replyTo === parent.id ? null : parent.id);
                  setReplyBody("");
                }}
                className="cursor-pointer transition hover:text-zinc-200"
              >
                Cevapla
              </button>
            )}
            {(userId === parent.user_id || isAdmin) && (
              <button type="button" onClick={() => removeComment(parent)} className="cursor-pointer text-rose-300 transition hover:text-rose-200">
                Sil
              </button>
            )}
            {userId && userId !== parent.user_id && (
              <button type="button" onClick={() => reportComment(parent)} className="cursor-pointer transition hover:text-zinc-200">
                Şikayet et
              </button>
            )}
          </CommentItem>

          {replyTo === parent.id && (
            <div className="ml-6 flex gap-2">
              <input
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                maxLength={2000}
                placeholder="Cevabın…"
                className="flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  setSending(true);
                  const ok = await onPost(replyBody, parent.id);
                  setSending(false);
                  if (ok) {
                    setReplyTo(null);
                    setReplyBody("");
                  }
                }}
                disabled={sending || !replyBody.trim()}
                className="cursor-pointer rounded-full bg-amber-400 px-4 py-2 text-sm font-bold text-zinc-950 disabled:opacity-40"
              >
                Gönder
              </button>
            </div>
          )}

          {replies.filter((r) => !r.is_hidden || isAdmin || r.user_id === userId).length > 0 && (
            <div className="ml-6 space-y-2 border-l border-white/10 pl-4">
              {replies
                .filter((r) => !r.is_hidden || isAdmin || r.user_id === userId)
                .map((reply) => (
                  <CommentItem key={reply.id} comment={reply}>
                    <button type="button" onClick={() => likeComment(reply)} className="cursor-pointer transition hover:text-amber-300">
                      {reply.liked_by_me ? "❤" : "🤍"} {reply.like_count}
                    </button>
                    {(userId === reply.user_id || isAdmin) && (
                      <button type="button" onClick={() => removeComment(reply)} className="cursor-pointer text-rose-300 transition hover:text-rose-200">
                        Sil
                      </button>
                    )}
                  </CommentItem>
                ))}
            </div>
          )}
        </div>
      ))}
      {sending && <p className="text-xs text-zinc-500">gönderiliyor…</p>}
    </div>
  );
}
