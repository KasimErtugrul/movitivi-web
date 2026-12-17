"use client";

// "Modunu Seç" + Rastgele: featured modlar arasından seç, rastgele içeriğe götür.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { MoodRow } from "@/types/supabase";
import { createSupabasePublicClient, SUPABASE_READY } from "@/lib/supabase/public";

interface MoodPickerProps {
  moods: MoodRow[];
}

export function MoodPicker({ moods }: MoodPickerProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<MoodRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const surprise = async () => {
    if (!selected) {
      setError("Önce bir mod seç, sonra sürprize varız!");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const supabase = createSupabasePublicClient();
      if (!supabase) throw new Error("Veri bağlantısı yok.");
      const { data, error: rpcError } = await supabase.rpc("random_title_by_mood", {
        p_mood_slug: selected.slug,
      });
      if (rpcError) throw new Error(rpcError.message);
      const rows = (data ?? []) as { tmdb_id: number; media_type: string }[];
      if (rows.length === 0) {
        setError("Bu modda henüz içerik yok — başka bir mod dene!");
        return;
      }
      const t = rows[0];
      router.push(t.media_type === "tv" ? `/tv/${t.tmdb_id}` : `/movie/${t.tmdb_id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rastgele seçim başarısız oldu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {SUPABASE_READY && moods.length > 0 ? (
        <>
          <div className="flex flex-wrap gap-2.5">
            {moods.map((mood) => (
              <button
                key={mood.id}
                type="button"
                onClick={() => {
                  setSelected(mood);
                  setError(null);
                }}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  selected?.id === mood.id
                    ? "border-amber-400 bg-amber-400 text-zinc-950"
                    : "border-white/15 bg-white/5 text-zinc-200 hover:border-amber-400/60 hover:text-amber-300"
                }`}
              >
                {mood.emoji ? `${mood.emoji} ` : ""}
                {mood.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={surprise}
              disabled={loading}
              className="cursor-pointer rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-extrabold text-zinc-950 transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Seçiliyor…" : "🎲 Rastgele Seç"}
            </button>
            {selected && (
              <Link
                href={`/mod/${selected.slug}`}
                className="text-sm font-semibold text-amber-300 hover:underline"
              >
                “{selected.name}” modundaki tüm içerikler →
              </Link>
            )}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
          Modlar yüklenemedi ya da henüz eklenmedi.
        </div>
      )}
      {error && <p className="text-sm text-rose-300">{error}</p>}
    </div>
  );
}
