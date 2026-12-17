/* eslint-disable max-lines-per-function */
"use client";

// Tavsiye gönderme: TMDB arama (mevcut /api/search) → içerik seç → not + mod önerisi.
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { submitRecommendationAction } from "@/app/actions/community";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import type { MoodRow } from "@/types/supabase";
import { SUPABASE_READY } from "@/lib/supabase/public";

interface SearchResult {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
}

export function RecommendationForm({ loggedIn }: { loggedIn: boolean }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [moods, setMoods] = useState<MoodRow[]>([]);
  const [moodId, setMoodId] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!SUPABASE_READY) return;
    const supabase = createSupabaseBrowserClient();
    let cancelled = false;
    void (async () => {
      const { data } = await supabase
        .from("moods")
        .select("id,slug,name,kind,description,emoji,color,sort_order,is_featured")
        .eq("kind", "mood")
        .order("sort_order");
      if (!cancelled) setMoods((data ?? []) as MoodRow[]);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const search = useCallback((q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    fetch(`/api/search?q=${encodeURIComponent(q)}&type=multi`)
      .then((r) => r.json())
      .then((data: { results?: SearchResult[] }) => {
        setResults(
          (data.results ?? []).filter(
            (r) => (r.media_type === "movie" || r.media_type === "tv") && (r.title || r.name)
          )
        );
      })
      .catch(() => setResults([]))
      .finally(() => setSearching(false));
  }, []);

  const onQueryChange = (value: string) => {
    setQuery(value);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => search(value), 350);
  };

  const submit = async () => {
    if (!selected) return;
    setSending(true);
    setError(null);
    const res = await submitRecommendationAction({
      tmdbId: selected.id,
      mediaType: (selected.media_type === "tv" ? "tv" : "movie") as "movie" | "tv",
      note,
      suggestedMoodId: moodId ? Number(moodId) : null,
    });
    setSending(false);
    if (!res.ok) {
      setError(res.message ?? "Tavsiye gönderilemedi.");
      return;
    }
    setDone(true);
    setSelected(null);
    setNote("");
  };

  if (!loggedIn) {
    return (
      <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
        Tavsiye göndermek için giriş yapmalısın.
      </p>
    );
  }

  if (done) {
    return (
      <div className="space-y-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-sm text-emerald-200">
        <p className="font-semibold">Tavsiyen incelemeye alındı, onaylanırsa Sizden! bölümünde yayınlanır.</p>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="cursor-pointer rounded-full bg-emerald-400 px-4 py-1.5 text-xs font-bold text-zinc-950"
        >
          Yeni tavsiye gönder
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!selected ? (
        <div className="space-y-3">
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Film veya dizi ara…"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
          />
          {searching && <p className="text-xs text-zinc-500">aranıyor…</p>}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {results.map((r) => (
              <button
                key={`${r.media_type}-${r.id}`}
                type="button"
                onClick={() => setSelected(r)}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-amber-400/60"
              >
                <span className="relative h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-white/5">
                  <Image
                    src={getTmdbImageUrl(r.poster_path, "w342") ?? "/file.svg"}
                    alt=""
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-zinc-100">
                    {r.title || r.name}
                  </span>
                  <span className="block text-xs text-zinc-500">
                    {(r.release_date || r.first_air_date || "").slice(0, 4)} ·{" "}
                    {r.media_type === "tv" ? "Dizi" : "Film"}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-amber-400/40 bg-amber-400/10 px-4 py-3">
            <span className="text-sm font-bold text-amber-200">
              {selected.title || selected.name}{" "}
              <span className="text-xs font-medium text-zinc-400">
                ({(selected.release_date || selected.first_air_date || "").slice(0, 4)} ·{" "}
                {selected.media_type === "tv" ? "Dizi" : "Film"})
              </span>
            </span>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="cursor-pointer text-xs text-zinc-400 hover:text-white"
            >
              değiştir
            </button>
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Neden herkesin izlemesi gerek? (isteğe bağlı, en fazla 1000 karakter)"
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
            Aynı içeriğe ikinci kez tavsiye gönderemezsin. Günde en fazla 10 tavsiye.
          </p>
        </div>
      )}
    </div>
  );
}
