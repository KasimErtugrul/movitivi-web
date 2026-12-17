/* eslint-disable complexity, max-lines-per-function */
import Image from "next/image";
import Link from "next/link";
import { createSupabasePublicClient, SUPABASE_READY } from "@/lib/supabase/public";
import { displayNameOf, safeAvatarUrl } from "@/lib/community/format";
import type { ProfileRow, ProfileStatsRow, CommentRow, UserTitleRow, TitleRow } from "@/types/supabase";
import { notFound } from "next/navigation";
import { TitleCard } from "@/components/community/TitleCard";
import type { Metadata } from "next";

export const revalidate = 60;

interface ProfilePageProps {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ sekme?: string }>;
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

const TABS = [
  { key: "yorumlar", label: "Yorumlar" },
  { key: "begenilenler", label: "Beğendikleri" },
  { key: "izlenenler", label: "İzlenenler" },
  { key: "sonra-izle", label: "Sonra İzle" },
] as const;

export default async function ProfilePage({ params, searchParams }: ProfilePageProps) {
  const { username } = await params;
  const query = await searchParams;
  const tab = (query.sekme ?? "yorumlar") as (typeof TABS)[number]["key"];

  if (!SUPABASE_READY) {
    return (
      <main className="min-h-screen bg-[#070709] px-4 py-16 text-center text-zinc-300">
        Topluluk veri bağlantısı yapılandırılmadı.
      </main>
    );
  }
  const supabase = createSupabasePublicClient()!;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id,username,display_name,avatar_url,role,show_activity,comment_count,created_at")
    .eq("username", username)
    .maybeSingle();
  const p = profile as ProfileRow | null;
  if (!p) notFound();

  // Oturum sahibi mi? (SSR'da cookie'li client gerektiği için istemciye delege
  // etmek yerine profile_stats + RLS'e güveniyoruz: show_activity=false ise
  // user_titles zaten döndürülmez. Kendi profili için etkinlik istemcide açılır.)
  const { data: stats } = await supabase
    .from("profile_stats")
    .select("*")
    .eq("user_id", p.id)
    .maybeSingle();
  const s = stats as ProfileStatsRow | null;

  const avatar = safeAvatarUrl(p.avatar_url);
  const letter = displayNameOf(p.username, p.display_name).charAt(0).toLocaleUpperCase("tr-TR");
  const joinYear = p.created_at ? new Date(p.created_at).getFullYear() : null;
  const activityVisible = p.show_activity; // RLS kendi satırını cookie ile görür (proxy yeniler)

  // Sekme verileri
  let comments: CommentRow[] = [];
  let activityTitles: TitleRow[] = [];
  if (tab === "yorumlar") {
    const { data } = await supabase
      .from("v_comments")
      .select("*")
      .eq("user_id", p.id)
      .order("created_at", { ascending: false })
      .limit(50);
    comments = (data ?? []) as CommentRow[];
  } else if (activityVisible) {
    const field = tab === "begenilenler" ? "liked" : tab === "izlenenler" ? "watched" : "in_watchlist";
    const { data } = await supabase
      .from("user_titles")
      .select(`titles(*)`)
      .eq("user_id", p.id)
      .eq(field, true)
      .order("updated_at", { ascending: false })
      .limit(48);
    activityTitles = (data ?? []).map((r) => (r as unknown as { titles: TitleRow | null }).titles ?? null).filter((t): t is TitleRow => Boolean(t));
  }

  return (
    <main className="min-h-screen bg-[#070709] px-4 py-10 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <section className="flex flex-wrap items-center gap-5 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-amber-400/40 bg-amber-400/15 text-2xl font-black text-amber-300">
            {avatar ? (
              <Image src={avatar} alt="" width={64} height={64} className="h-16 w-16 object-cover" unoptimized />
            ) : (
              letter
            )}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-black text-white">{displayNameOf(p.username, p.display_name)}</h1>
            <p className="text-sm text-zinc-400">
              @{p.username}
              {joinYear ? ` · ${joinYear}'den beri üye` : ""}
              {p.role === "admin" ? " · Admin" : ""}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            <ProfileStat label={s?.rank_title ?? "Yeni Üye"} value="" />
            <ProfileStat label="yorum" value={String(s?.comment_count ?? p.comment_count ?? 0)} />
            <ProfileStat label="tavsiye" value={String(s?.approved_recommendation_count ?? 0)} />
            <ProfileStat label="izlediği" value={String(s?.watched_count ?? 0)} />
          </div>
        </section>

        <nav className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const locked = t.key !== "yorumlar" && !activityVisible;
            return (
              <Link
                key={t.key}
                href={`/profil/${username}?sekme=${t.key}`}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  tab === t.key
                    ? "bg-amber-400 text-zinc-950"
                    : "border border-white/15 bg-white/5 text-zinc-200 hover:border-amber-400/60 hover:text-amber-300"
                }`}
              >
                {t.label}
                {locked ? " 🔒" : ""}
              </Link>
            );
          })}
        </nav>

        {tab === "yorumlar" ? (
          comments.length === 0 ? (
            <Empty text="Henüz yorum yazmamış." />
          ) : (
            <div className="space-y-3">
              {comments
                .filter((c) => !c.is_hidden)
                .map((c) => (
                  <div key={c.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-xs text-zinc-500">
                      {c.title_id ? (
                        <span>
                          {c.title_id ? "bir içerikte" : ""} ·{" "}
                          {new Date(c.created_at).toLocaleDateString("tr-TR")}
                        </span>
                      ) : (
                        <span>site geneli · {new Date(c.created_at).toLocaleDateString("tr-TR")}</span>
                      )}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">{c.body}</p>
                  </div>
                ))}
            </div>
          )
        ) : !activityVisible ? (
          <Empty text="Bu kullanıcı etkinliğini gizli tutuyor." />
        ) : activityTitles.length === 0 ? (
          <Empty text="Bu listede henüz içerik yok." />
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {activityTitles.map((t) => (
              <TitleCard
                key={t.id}
                item={{
                  id: t.id,
                  tmdb_id: t.tmdb_id,
                  media_type: t.media_type,
                  title: t.title,
                  original_title: t.original_title,
                  year: t.year,
                  poster_path: t.poster_path,
                  view_count: t.view_count,
                  comment_count: t.comment_count,
                  like_count: t.like_count,
                  watched_count: t.watched_count,
                  watchlist_count: t.watchlist_count,
                  created_at: t.created_at,
                  primary_mood_slug: null,
                  primary_mood_name: null,
                  views_today: 0,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function ProfileStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
      <div className="text-lg font-black text-amber-300">{value || "—"}</div>
      <div className="text-[11px] text-zinc-400">{label}</div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">
      {text}
    </p>
  );
}
