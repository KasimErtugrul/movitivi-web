/* eslint-disable react-hooks/set-state-in-effect */
"use client";

// En Aktif Üyeler — Ay/Yıl/Tümü sekmeli (top_commenters RPC).
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createSupabasePublicClient, SUPABASE_READY } from "@/lib/supabase/public";
import type { TopCommenterRow } from "@/types/supabase";
import { safeAvatarUrl } from "@/lib/community/format";

const PERIODS = [
  { key: "month", label: "Bu Ay" },
  { key: "year", label: "Bu Yıl" },
  { key: "all", label: "Tüm Zamanlar" },
] as const;

export function TopMembers({ initial }: { initial: TopCommenterRow[] }) {
  const [period, setPeriod] = useState<"month" | "year" | "all">("month");
  const [rows, setRows] = useState<TopCommenterRow[]>(initial);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (p: "month" | "year" | "all") => {
    if (!SUPABASE_READY) return;
    setLoading(true);
    try {
      const supabase = createSupabasePublicClient()!;
      const { data, error } = await supabase.rpc("top_commenters", { p_period: p, p_limit: 10 });
      if (!error) setRows((data ?? []) as TopCommenterRow[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (period !== "month") void load(period);
  }, [period, load]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Topluluk
          </div>
          <h2 className="mt-1.5 text-xl font-black text-white sm:text-2xl">En Aktif Üyeler</h2>
        </div>
        <div className="flex gap-1.5 rounded-full border border-white/10 bg-white/5 p-1">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                period === p.key ? "bg-amber-400 text-zinc-950" : "text-zinc-300 hover:text-amber-300"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">
          Henüz sıralama yok — ilk yorumları sen yazarak öne çıkabilirsin!
        </p>
      ) : (
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row, i) => {
            const avatar = safeAvatarUrl(row.avatar_url);
            const letter = (row.display_name || row.username).charAt(0).toLocaleUpperCase("tr-TR");
            return (
              <li key={row.user_id}>
                <Link
                  href={`/profil/${row.username}`}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-amber-400/50"
                >
                  <span className="w-5 text-center text-sm font-black text-amber-400">{i + 1}</span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-amber-400/40 bg-amber-400/15 text-sm font-black text-amber-300">
                    {avatar ? (
                      <Image src={avatar} alt="" width={36} height={36} className="h-9 w-9 object-cover" unoptimized />
                    ) : (
                      letter
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-zinc-100">
                      {row.display_name || row.username}
                    </span>
                    <span className="block truncate text-[11px] text-zinc-500">
                      {row.rank_title} · {row.comment_count} yorum
                    </span>
                  </span>
                  {loading && <span className="text-xs text-zinc-600">…</span>}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
