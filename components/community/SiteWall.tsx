/* eslint-disable max-lines-per-function */
"use client";

// Site geneli yorum duvarı: liste istemciden yüklenir (like_by_me kişiye özel).
// Gönder: postCommentAction (server action). Sabitler üstte, giriş zorunlu.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CommentItem } from "./CommentItem";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { postCommentAction, likeCommentAction, deleteCommentAction, reportCommentAction } from "@/app/actions/community";
import type { CommentRow } from "@/types/supabase";
import { SUPABASE_READY } from "@/lib/supabase/public";
import { REPORT_REASONS } from "@/lib/community/format";

interface WallProps {
  /** SSR başlangıç verisi (ISR ile). İstemci tazeleyip birleştirir. */
  initialComments: CommentRow[];
  limit?: number;
}

export function SiteWall({ initialComments, limit = 30 }: WallProps) {
  const [comments, setComments] = useState<CommentRow[]>(initialComments);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const sync = async () => {
      if (!SUPABASE_READY) return;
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
      } else {
        setIsAdmin(false);
      }
    };
    void sync();
    const { data } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => void sync(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const refresh = useCallback(async () => {
    if (!SUPABASE_READY) return;
    try {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase
        .from("v_comments")
        .select("*")
        .is("title_id", null)
        .order("created_at", { ascending: false })
        .limit(limit);
      setComments((data ?? []) as CommentRow[]);
    } catch {
      // sessizce mevcut listeyi koru
    }
  }, [limit]);

  const submit = async () => {
    setSending(true);
    setError(null);
    const result = await postCommentAction(body, null);
    setSending(false);
    if (!result.ok) {
      setError(result.message ?? "Yorum gönderilemedi.");
      return;
    }
    setBody("");
    setNotice("Yorumun yayınlandı!");
    await refresh();
  };

  const visible = comments
    .filter((c) => !c.is_hidden || isAdmin || c.user_id === userId)
    .sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
      return b.created_at.localeCompare(a.created_at);
    });

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Misafir Defteri
          </div>
          <h2 className="mt-1.5 text-xl font-black text-white sm:text-2xl">
            Site Geneli Yorumlar
          </h2>
        </div>
      </div>

      {userId ? (
        <div className="space-y-3 rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Ne düşünüyorsun? İzlediğin son şey neydi?"
            className="w-full resize-y rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">{body.length}/2000</span>
            <button
              type="button"
              onClick={submit}
              disabled={sending || !body.trim()}
              className="cursor-pointer rounded-full bg-amber-400 px-5 py-2 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sending ? "Gönderiliyor…" : "Yorum Yap"}
            </button>
          </div>
          {error && <p className="text-sm text-rose-300">{error}</p>}
          {notice && <p className="text-sm text-emerald-300">{notice}</p>}
        </div>
      ) : (
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
          <Link href="/giris" className="font-semibold text-amber-300 hover:underline">
            Giriş yap
          </Link>{" "}
          ya da{" "}
          <Link href="/kayit" className="font-semibold text-amber-300 hover:underline">
            üye ol
          </Link>{" "}
          — yorum yapmak için hesap yeterli.
        </p>
      )}

      <div className="space-y-3">
        {visible.length === 0 && (
          <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">
            Duvar henüz sessiz. İlk yorumu sen yaz!
          </p>
        )}
        {visible.map((comment) => (
          <CommentItem key={comment.id} comment={comment}>
            <button
              type="button"
              onClick={async () => {
                if (!userId) {
                  setError("Beğenmek için giriş yapmalısın.");
                  return;
                }
                const res = await likeCommentAction(comment.id, !comment.liked_by_me);
                if (res.ok) {
                  await refresh();
                } else {
                  setError(res.message ?? null);
                }
              }}
              className="cursor-pointer transition hover:text-amber-300"
            >
              {comment.liked_by_me ? "❤" : "🤍"} {comment.like_count}
            </button>
            {userId === comment.user_id && (
              <button
                type="button"
                onClick={async () => {
                  const res = await deleteCommentAction(comment.id);
                  if (res.ok) await refresh();
                  else setError(res.message ?? null);
                }}
                className="cursor-pointer text-rose-300 transition hover:text-rose-200"
              >
                Sil
              </button>
            )}
            {userId && userId !== comment.user_id && (
              <button
                type="button"
                onClick={() => {
                  const reason = window.prompt(
                    "Şikayet nedeni:\n" + REPORT_REASONS.map((r, i) => `${i + 1}. ${r.label}`).join("\n") +
                      "\n\nNumarayı yaz (boş bırakıp iptal):"
                  );
                  if (!reason?.trim()) return;
                  const idx = parseInt(reason, 10);
                  const selected = REPORT_REASONS[idx - 1]?.value;
                  if (!selected) {
                    setError("Geçersiz seçim.");
                    return;
                  }
                  void reportCommentAction(comment.id, selected).then(async (res) => {
                    if (res.ok) setNotice(res.message ?? "Şikayet iletildi.");
                    else setError(res.message ?? null);
                  });
                }}
                className="cursor-pointer transition hover:text-zinc-200"
              >
                Şikayet et
              </button>
            )}
          </CommentItem>
        ))}
      </div>
    </section>
  );
}
