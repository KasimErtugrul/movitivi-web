/* eslint-disable react-hooks/set-state-in-effect */
"use client";

// Tavsiyelerim: durum rozetleri (Bekliyor / Yayında / Reddedildi + sebep), bekleyeni sil.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import { relativeTimeTr } from "@/lib/community/format";
import type { RecommendationRow, TitleRow } from "@/types/supabase";
import { SUPABASE_READY } from "@/lib/supabase/public";

interface MyRec extends RecommendationRow {
  titles: TitleRow | null;
}

const STATUS_LABEL = {
  pending: { label: "Bekliyor", cls: "bg-amber-400/20 text-amber-300" },
  approved: { label: "Yayında", cls: "bg-emerald-400/20 text-emerald-300" },
  rejected: { label: "Reddedildi", cls: "bg-rose-400/20 text-rose-300" },
} as const;

export function MyRecommendations() {
  const [recs, setRecs] = useState<MyRec[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!SUPABASE_READY) {
      setLoading(false);
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("recommendations")
      .select("*, titles(id,tmdb_id,media_type,title,year,poster_path)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setRecs((data ?? []) as unknown as MyRec[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const deletePending = async (id: number) => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("recommendations")
      .delete()
      .eq("id", id)
      .eq("status", "pending");
    if (error) {
      setNotice("Sadece bekleyen tavsiyelerini silebilirsin.");
      return;
    }
    setNotice("Bekleyen tavsiye silindi.");
    await load();
  };

  if (loading) {
    return <p className="text-sm text-zinc-500">Yükleniyor…</p>;
  }

  if (recs.length === 0) {
    return (
      <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">
        Henüz tavsiye göndermemişsin.{" "}
        <Link href="/tavsiye-gonder" className="font-semibold text-amber-300 hover:underline">
          İlk tavsiyeni gönder →
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {notice && <p className="text-sm text-emerald-300">{notice}</p>}
      {recs.map((rec) => {
        const status = STATUS_LABEL[rec.status];
        const t = rec.titles;
        return (
          <div
            key={rec.id}
            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <span className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-white/5">
              <Image
                src={getTmdbImageUrl(t?.poster_path ?? null, "w342") ?? "/file.svg"}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {t ? (
                  <Link
                    href={t.media_type === "tv" ? `/tv/${t.tmdb_id}` : `/movie/${t.tmdb_id}`}
                    className="text-sm font-bold text-zinc-100 transition hover:text-amber-300"
                  >
                    {t.title}
                  </Link>
                ) : (
                  <span className="text-sm font-bold text-zinc-400">İçerik</span>
                )}
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${status.cls}`}>
                  {status.label}
                </span>
                <span className="text-[11px] text-zinc-500">{relativeTimeTr(rec.created_at)}</span>
              </div>
              {rec.note && <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{rec.note}</p>}
              {rec.status === "rejected" && rec.reject_reason && (
                <p className="mt-1 text-xs text-rose-300">Red gerekçesi: {rec.reject_reason}</p>
              )}
            </div>
            {rec.status === "pending" && (
              <button
                type="button"
                onClick={() => deletePending(rec.id)}
                className="cursor-pointer rounded-full border border-rose-400/40 px-3 py-1.5 text-xs font-bold text-rose-300 transition hover:bg-rose-400/20"
              >
                Sil
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
