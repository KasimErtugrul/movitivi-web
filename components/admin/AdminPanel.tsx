/* eslint-disable max-lines, max-lines-per-function, react-hooks/set-state-in-effect */
"use client";

// Admin paneli — tüm yazma işlemleri Server Action'larla (sunucuda admin doğrulanır).
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import {
  approveRecommendationAction,
  rejectRecommendationAction,
  hideCommentAction,
  pinCommentAction,
  resolveReportAction,
  addCuratedPickAction,
  moveCuratedPickAction,
  deleteCuratedPickAction,
  addTitleMoodAction,
  removeTitleMoodAction,
  setTitlePrimaryMoodAction,
  adminSearchTitlesAction,
} from "@/app/actions/admin";
import type {
  RecommendationRow,
  TitleRow,
  CommentRow,
  CommentReportRow,
  MoodRow,
} from "@/types/supabase";
import { REPORT_REASONS } from "@/lib/community/format";
import { SUPABASE_READY } from "@/lib/supabase/public";

type PickRow = {
  id: number;
  note: string | null;
  featured: boolean;
  position: number;
  titles: TitleRow | null;
  moods: { slug: string; name: string } | null;
};

type ReportRow = CommentReportRow & { comments: { body: string; is_hidden: boolean } | null };

const TABS = ["Tavsiye Kuyruğu", "Şikayetler", "Editöryel Seçkiler", "Mod Atama", "Yorumlar"] as const;

export function AdminPanel() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Tavsiye Kuyruğu");

  return (
    <div className="space-y-8">
      <nav className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === t
                ? "bg-amber-400 text-zinc-950"
                : "border border-white/15 bg-white/5 text-zinc-200 hover:border-amber-400/60 hover:text-amber-300"
            }`}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "Tavsiye Kuyruğu" && <QueueSection />}
      {tab === "Şikayetler" && <ReportsSection />}
      {tab === "Editöryel Seçkiler" && <CuratedSection />}
      {tab === "Mod Atama" && <MoodAssignSection />}
      {tab === "Yorumlar" && <CommentsSection />}
    </div>
  );
}

function useMoods() {
  const [moods, setMoods] = useState<MoodRow[]>([]);
  useEffect(() => {
    if (!SUPABASE_READY) return;
    const supabase = createSupabaseBrowserClient();
    let cancelled = false;
    void (async () => {
      const { data } = await supabase
        .from("moods")
        .select("id,slug,name,kind,description,emoji,color,sort_order,is_featured")
        .order("sort_order");
      if (!cancelled) setMoods((data ?? []) as MoodRow[]);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return moods;
}

// --- 1. Tavsiye kuyruğu ---
function QueueSection() {
  const moods = useMoods();
  const [queue, setQueue] = useState<(RecommendationRow & { titles: TitleRow | null })[]>([]);
  const [primary, setPrimary] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("recommendations")
      .select("*, titles(id,tmdb_id,media_type,title,year,poster_path)")
      .eq("status", "pending")
      .order("created_at", { ascending: true });
    setQueue((data ?? []) as unknown as (RecommendationRow & { titles: TitleRow | null })[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const approve = async (recId: number) => {
    const res = await approveRecommendationAction(
      recId,
      primary[recId] ? Number(primary[recId]) : null
    );
    setNotice(res.message ?? null);
    await load();
  };

  const reject = async (recId: number) => {
    const reason = window.prompt("Red gerekçesi (isteğe bağlı):") ?? undefined;
    const res = await rejectRecommendationAction(recId, reason);
    setNotice(res.message ?? null);
    await load();
  };

  if (loading) return <p className="text-sm text-zinc-500">Yükleniyor…</p>;
  if (queue.length === 0)
    return <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">Kuyruk boş 🎉</p>;

  return (
    <div className="space-y-3">
      {notice && <p className="text-sm text-emerald-300">{notice}</p>}
      {queue.map((rec) => {
        const t = rec.titles;
        return (
          <div key={rec.id} className="flex flex-wrap items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <span className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-white/5">
              <Image
                src={getTmdbImageUrl(t?.poster_path ?? null, "w342") ?? "/file.svg"}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {t && (
                  <Link
                    href={t.media_type === "tv" ? `/tv/${t.tmdb_id}` : `/movie/${t.tmdb_id}`}
                    className="text-sm font-bold text-zinc-100 hover:text-amber-300"
                  >
                    {t.title} {t.year ? `(${t.year})` : ""}
                  </Link>
                )}
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-zinc-300">
                  {t?.media_type === "tv" ? "Dizi" : "Film"}
                </span>
              </div>
              {rec.note && <p className="text-xs leading-relaxed text-zinc-300 italic">“{rec.note}”</p>}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={primary[rec.id] ?? ""}
                  onChange={(e) => setPrimary((p) => ({ ...p, [rec.id]: e.target.value }))}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
                >
                  <option value="">Ana mod seç (isteğe bağlı)</option>
                  {moods
                    .filter((m) => m.kind === "mood")
                    .map((m) => (
                      <option key={m.id} value={m.id} className="bg-[#101014]">
                        {m.name}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  onClick={() => approve(rec.id)}
                  className="cursor-pointer rounded-full bg-emerald-400 px-4 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-emerald-300"
                >
                  Onayla
                </button>
                <button
                  type="button"
                  onClick={() => reject(rec.id)}
                  className="cursor-pointer rounded-full border border-rose-400/40 px-4 py-1.5 text-xs font-bold text-rose-300 transition hover:bg-rose-400/20"
                >
                  Reddet
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --- 2. Şikayetler ---
function ReportsSection() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("comment_reports")
      .select("*, comments(body,is_hidden)")
      .eq("status", "open")
      .order("created_at", { ascending: true });
    setReports((data ?? []) as unknown as ReportRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <p className="text-sm text-zinc-500">Yükleniyor…</p>;
  if (reports.length === 0)
    return <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">Açık şikayet yok.</p>;

  return (
    <div className="space-y-3">
      {notice && <p className="text-sm text-emerald-300">{notice}</p>}
      {reports.map((r) => (
        <div key={r.id} className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-rose-400/20 px-2 py-0.5 font-bold text-rose-300">
              {REPORT_REASONS.find((x) => x.value === r.reason)?.label ?? r.reason}
            </span>
            <span className="text-zinc-500">{new Date(r.created_at).toLocaleString("tr-TR")}</span>
          </div>
          <p className="text-sm text-zinc-200">{r.comments?.body ?? "(yorum silinmiş)"}</p>
          {r.details && <p className="text-xs text-zinc-400 italic">Şikayet notu: {r.details}</p>}
          <div className="flex flex-wrap gap-2">
            {r.comments && !r.comments.is_hidden && (
              <button
                type="button"
                onClick={async () => {
                  const res = await hideCommentAction(r.comment_id, true);
                  setNotice(res.message ?? null);
                  await load();
                }}
                className="cursor-pointer rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-zinc-950"
              >
                Yorumu Gizle
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                const res = await resolveReportAction(r.id, "resolved");
                setNotice(res.message ?? null);
                await load();
              }}
              className="cursor-pointer rounded-full bg-emerald-400 px-3 py-1.5 text-xs font-bold text-zinc-950"
            >
              Çözüldü
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await resolveReportAction(r.id, "dismissed");
                setNotice(res.message ?? null);
                await load();
              }}
              className="cursor-pointer rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold text-zinc-300"
            >
              Reddet
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// --- 3. Editöryel seçkiler ---
function CuratedSection() {
  const moods = useMoods();
  const [picks, setPicks] = useState<PickRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchQ, setSearchQ] = useState("");
  const [results, setResults] = useState<{ tmdb_id: number; media_type: "movie" | "tv"; title: string; year: number | null; poster_path: string | null }[]>([]);
  const [newMood, setNewMood] = useState("");
  const [newNote, setNewNote] = useState("");
  const [newFeatured, setNewFeatured] = useState(false);
  const [pending, setPending] = useState<{ tmdb_id: number; media_type: "movie" | "tv" } | null>(null);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("curated_picks")
      .select("id,note,featured,position,titles(id,tmdb_id,media_type,title,year,poster_path),moods(slug,name)")
      .order("position");
    setPicks((data ?? []) as unknown as PickRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const search = async () => {
    const res = await adminSearchTitlesAction(searchQ);
    if (res.ok && res.data) setResults(res.data);
    else setNotice(res.message ?? "Arama başarısız.");
  };

  if (loading) return <p className="text-sm text-zinc-500">Yükleniyor…</p>;

  return (
    <div className="space-y-6">
      {notice && <p className="text-sm text-emerald-300">{notice}</p>}

      {/* Ekleme formu */}
      <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <h3 className="text-sm font-black text-white">Yeni Seçki Ekle</h3>
        <div className="flex flex-wrap gap-2">
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="TMDB'de ara…"
            className="flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={search}
            className="cursor-pointer rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-zinc-100"
          >
            Ara
          </button>
        </div>
        {results.length > 0 && (
          <div className="space-y-1.5">
            {results.map((r) => (
              <button
                key={`${r.media_type}-${r.tmdb_id}`}
                type="button"
                onClick={() => setPending({ tmdb_id: r.tmdb_id, media_type: r.media_type })}
                className={`block w-full cursor-pointer rounded-xl border px-3 py-2 text-left text-xs transition ${
                  pending?.tmdb_id === r.tmdb_id
                    ? "border-amber-400 bg-amber-400/20 text-amber-200"
                    : "border-white/10 text-zinc-200 hover:border-amber-400/50"
                }`}
              >
                {r.title} ({r.year}) — {r.media_type === "tv" ? "Dizi" : "Film"}
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={newMood}
            onChange={(e) => setNewMood(e.target.value)}
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
          >
            <option value="">Mod (isteğe bağlı)</option>
            {moods.map((m) => (
              <option key={m.id} value={m.id} className="bg-[#101014]">
                {m.name} ({m.kind})
              </option>
            ))}
          </select>
          <input
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="MoviTivi notu…"
            className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          <label className="flex items-center gap-1.5 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={newFeatured}
              onChange={(e) => setNewFeatured(e.target.checked)}
              className="accent-amber-400"
            />
            Öne çıkar
          </label>
          <button
            type="button"
            onClick={async () => {
              if (!pending) {
                setNotice("Önce içerik seç.");
                return;
              }
              const res = await addCuratedPickAction(
                pending.tmdb_id,
                pending.media_type,
                newMood ? Number(newMood) : null,
                newNote,
                newFeatured
              );
              setNotice(res.message ?? null);
              setPending(null);
              setNewNote("");
              setNewFeatured(false);
              setSearchQ("");
              setResults([]);
              await load();
            }}
            disabled={!pending}
            className="cursor-pointer rounded-full bg-amber-400 px-4 py-1.5 text-xs font-bold text-zinc-950 disabled:opacity-40"
          >
            Ekle
          </button>
        </div>
      </div>

      {/* Mevcut seçkiler */}
      <div className="space-y-2">
        {picks.map((pick) => (
          <div key={pick.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-sm">
            <span className="w-8 text-center text-xs text-zinc-500">#{pick.position}</span>
            {pick.titles && (
              <Link
                href={pick.titles.media_type === "tv" ? `/tv/${pick.titles.tmdb_id}` : `/movie/${pick.titles.tmdb_id}`}
                className="font-bold text-zinc-100 hover:text-amber-300"
              >
                {pick.titles.title}
              </Link>
            )}
            {pick.moods && (
              <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {pick.moods.name}
              </span>
            )}
            {pick.featured && (
              <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                öne çıkan
              </span>
            )}
            {pick.note && <span className="min-w-0 flex-1 truncate text-xs italic text-zinc-400">“{pick.note}”</span>}
            <span className="flex gap-1.5">
              <button type="button" onClick={() => moveCuratedPickAction(pick.id, "up").then(() => load())} className="cursor-pointer rounded-full border border-white/15 px-2 py-1 text-xs text-zinc-300">
                ↑
              </button>
              <button type="button" onClick={() => moveCuratedPickAction(pick.id, "down").then(() => load())} className="cursor-pointer rounded-full border border-white/15 px-2 py-1 text-xs text-zinc-300">
                ↓
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await deleteCuratedPickAction(pick.id);
                  setNotice(res.message ?? null);
                  await load();
                }}
                className="cursor-pointer rounded-full border border-rose-400/40 px-2 py-1 text-xs text-rose-300"
              >
                Sil
              </button>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- 4. Mod atama ---
function MoodAssignSection() {
  const moods = useMoods();
  const [searchQ, setSearchQ] = useState("");
  const [titles, setTitles] = useState<{ id: number; title: string; media_type: string }[]>([]);
  const [selected, setSelected] = useState<{ id: number; title: string } | null>(null);
  const [currentMoods, setCurrentMoods] = useState<{ mood_id: number; slug: string; name: string; is_primary: boolean }[]>([]);
  const [newMood, setNewMood] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const searchTitles = async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("titles")
      .select("id,title,media_type")
      .ilike("title", `%${searchQ.trim()}%`)
      .order("created_at", { ascending: false })
      .limit(10);
    setTitles((data ?? []) as { id: number; title: string; media_type: string }[]);
  };

const setMoodsOfState = (data: unknown) => {
    const rows = (data ?? []) as { mood_id: number; is_primary: boolean; moods: { slug: string; name: string } }[];
    setCurrentMoods(rows.map((r) => ({ mood_id: r.mood_id, slug: r.moods?.slug ?? "", name: r.moods?.name ?? "", is_primary: r.is_primary })));
  };

  const loadMoodsOf = useCallback(async (titleId: number) => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("title_moods")
      .select("mood_id,is_primary,moods(slug,name)")
      .eq("title_id", titleId);
    setMoodsOfState(data);
  }, []);


  return (
    <div className="space-y-5">
      {notice && <p className="text-sm text-emerald-300">{notice}</p>}
      <div className="flex flex-wrap gap-2">
        <input
          value={searchQ}
          onChange={(e) => setSearchQ(e.target.value)}
          placeholder="Sistemdeki içerik adını ara…"
          className="flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={searchTitles}
          className="cursor-pointer rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-zinc-100"
        >
          Ara
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {titles.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={async () => {
              setSelected(t);
              await loadMoodsOf(t.id);
            }}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs transition ${
              selected?.id === t.id
                ? "border-amber-400 bg-amber-400/20 text-amber-200"
                : "border-white/15 text-zinc-200 hover:border-amber-400/50"
            }`}
          >
            {t.title} ({t.media_type === "tv" ? "Dizi" : "Film"})
          </button>
        ))}
      </div>

      {selected && (
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <h3 className="text-sm font-black text-white">“{selected.title}” — Modlar</h3>
          <div className="flex flex-wrap gap-2">
            {currentMoods.map((m) => (
              <span
                key={m.mood_id}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-zinc-200"
              >
                {m.name}
                {m.is_primary && <b className="text-amber-400">★</b>}
                {!m.is_primary && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await setTitlePrimaryMoodAction(selected.id, m.mood_id);
                      setNotice(res.message ?? null);
                      await loadMoodsOf(selected.id);
                    }}
                    className="cursor-pointer text-[10px] text-amber-300 underline"
                  >
                    ana yap
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    const res = await removeTitleMoodAction(selected.id, m.mood_id);
                    setNotice(res.message ?? null);
                    await loadMoodsOf(selected.id);
                  }}
                  className="cursor-pointer text-[10px] text-rose-300"
                >
                  ✕
                </button>
              </span>
            ))}
            {currentMoods.length === 0 && <span className="text-xs text-zinc-500">Henüz mod atanmamış.</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={newMood}
              onChange={(e) => setNewMood(e.target.value)}
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-zinc-100 focus:outline-none"
            >
              <option value="">Mod seç</option>
              {moods.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#101014]">
                  {m.name} ({m.kind})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={async () => {
                if (!newMood) return;
                const res = await addTitleMoodAction(selected.id, Number(newMood));
                setNotice(res.message ?? null);
                setNewMood("");
                await loadMoodsOf(selected.id);
              }}
              disabled={!newMood}
              className="cursor-pointer rounded-full bg-amber-400 px-4 py-1.5 text-xs font-bold text-zinc-950 disabled:opacity-40"
            >
              Mod Ekle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// --- 5. Yorum yönetimi ---
function CommentsSection() {
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyBody, setReplyBody] = useState("");

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("v_comments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40);
    setComments((data ?? []) as CommentRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <p className="text-sm text-zinc-500">Yükleniyor…</p>;

  return (
    <div className="space-y-3">
      {notice && <p className="text-sm text-emerald-300">{notice}</p>}
      {comments.map((c) => (
        <div key={c.id} className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <b className="text-zinc-200">{c.display_name || c.username || "Silinmiş kullanıcı"}</b>
            <span>{new Date(c.created_at).toLocaleString("tr-TR")}</span>
            <span className="text-zinc-600">{c.title_id ? `içerik #${c.title_id}` : "site geneli"}</span>
            {c.is_hidden && <span className="rounded-full bg-rose-400/20 px-2 py-0.5 text-rose-300">gizli</span>}
            {c.is_pinned && <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-sky-300">sabit</span>}
          </div>
          <p className="text-sm text-zinc-200">{c.body}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                const res = await hideCommentAction(c.id, !c.is_hidden);
                setNotice(res.message ?? null);
                await load();
              }}
              className="cursor-pointer rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-zinc-200"
            >
              {c.is_hidden ? "Gizleme Kaldır" : "Gizle"}
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await pinCommentAction(c.id, !c.is_pinned);
                setNotice(res.message ?? null);
                await load();
              }}
              className="cursor-pointer rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-zinc-200"
            >
              {c.is_pinned ? "Sabitlemeyi Kaldır" : "Sabitle"}
            </button>
            <button
              type="button"
              onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}
              className="cursor-pointer rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-amber-300"
            >
              Admin Cevabı
            </button>
          </div>
          {replyTo === c.id && (
            <div className="flex gap-2">
              <input
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder="Admin cevabı…"
                className="flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  // Admin cevabı: parent_id ile aynı bağlama yazılır
                  const { postCommentAction } = await import("@/app/actions/community");
                  const res = await postCommentAction(replyBody, c.title_id, c.id);
                  setNotice(res.message ?? (res.ok ? "Cevap yazıldı." : "Cevap yazılamadı."));
                  setReplyTo(null);
                  setReplyBody("");
                  await load();
                }}
                disabled={!replyBody.trim()}
                className="cursor-pointer rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 disabled:opacity-40"
              >
                Gönder
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
