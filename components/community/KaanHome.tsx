// "Kaan'ın Tavsiyesi" tarzı topluluk ana sayfası (ISR: revalidate ana sayfada).
import Image from "next/image";
import Link from "next/link";
import { CommunityRow } from "./CommunityRow";
import { MoodPicker } from "./MoodPicker";
import { SiteWall } from "./SiteWall";
import { TopMembers } from "./TopMembers";
import { CommentItem } from "./CommentItem";
import {
  getApprovedRecommendations,
  getFeaturedMoods,
  getFeaturedPick,
  getSiteWall,
  getTitleCardsBy,
  getTitleCardsByMood,
  getTopCommenters,
} from "@/lib/queries/community";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

const PLACEHOLDER = "/file.svg";
const CARDS_PER_ROW = 12;

export async function KaanHome() {
  const [featuredPick, moods, fresh, popular, liked, commented, community, wall, topMembers] =
    await Promise.all([
      getFeaturedPick(),
      getFeaturedMoods(),
      getTitleCardsBy("created_at", CARDS_PER_ROW),
      getTitleCardsBy("view_count", CARDS_PER_ROW),
      getTitleCardsBy("like_count", CARDS_PER_ROW),
      getTitleCardsBy("comment_count", CARDS_PER_ROW),
      getApprovedRecommendations(CARDS_PER_ROW),
      getSiteWall(30),
      getTopCommenters("month", 10),
    ]);

  // Öne çıkan mood'ların editöryel satırları (en fazla 4 satır).
  const moodRows = await Promise.all(
    moods
      .filter((m) => m.kind === "mood")
      .slice(0, 4)
      .map(async (mood) => ({ mood, picks: await getTitleCardsByMood(mood.slug, CARDS_PER_ROW) }))
  );

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
      {/* Öne çıkan seçki + Modunu Seç */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3.5 py-1.5 text-xs font-bold tracking-widest text-amber-300 ring-1 ring-amber-400/30 uppercase">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
            Kaan&apos;ın Tavsiyesi
          </div>
          {featuredPick ? (
            <div className="flex flex-col gap-5 sm:flex-row">
              <Link
                href={featuredPick.titles.media_type === "tv" ? `/tv/${featuredPick.titles.tmdb_id}` : `/movie/${featuredPick.titles.tmdb_id}`}
                className="relative block aspect-[2/3] w-36 shrink-0 overflow-hidden rounded-2xl border border-amber-400/40 sm:w-44"
              >
                <Image
                  src={getTmdbImageUrl(featuredPick.titles.poster_path, "w342") ?? PLACEHOLDER}
                  alt={featuredPick.titles.title}
                  fill
                  sizes="176px"
                  className="object-cover"
                  priority
                />
              </Link>
              <div className="min-w-0 space-y-3">
                <h1 className="text-3xl font-black leading-tight text-white sm:text-4xl">
                  {featuredPick.titles.title}
                </h1>
                {featuredPick.moods?.name && (
                  <span className="inline-block rounded-full bg-amber-400/90 px-3 py-1 text-xs font-bold text-zinc-950">
                    {featuredPick.moods.emoji ? `${featuredPick.moods.emoji} ` : ""}
                    {featuredPick.moods.name}
                  </span>
                )}
                {featuredPick.note && (
                  <p className="text-base leading-relaxed text-zinc-300 italic">
                    “{featuredPick.note}”
                  </p>
                )}
                <Link
                  href={featuredPick.titles.media_type === "tv" ? `/tv/${featuredPick.titles.tmdb_id}` : `/movie/${featuredPick.titles.tmdb_id}`}
                  className="inline-block rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-extrabold text-zinc-950 transition hover:opacity-90"
                >
                  Detayı Gör
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-zinc-300">
              <h1 className="text-2xl font-black text-white sm:text-3xl">
                Bu hafta Kaan henüz seçim yapmadı
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Öne çıkan seçki admin panelinden eklendiğinde burada yayınlanır. Şimdilik
                modunu seç ve sürpriz bir içeriğe atla!
              </p>
            </div>
          )}
          <MoodPicker moods={moods} />
        </div>

        <div className="lg:col-span-5">
          <TopMembers initial={topMembers} />
        </div>
      </section>

      {/* Şeritler */}
      <CommunityRow eyebrow="Sistemde Yeni" title="Tazeler" items={fresh.items} href="/tazeler" />
      <CommunityRow
        eyebrow="Topluluk Favorileri"
        title="Sizden!"
        recommendations={community.items}
        href="/sizden"
        emptyText="Henüz onaylanmış tavsiye yok. Sen de tavsiyeni gönder — admin onayından sonra burada yayınlanır!"
      />
      <CommunityRow eyebrow="En Çok İzlenenler" title="Çok Tıklananlar" items={popular.items} href="/cok-tiklananlar" />
      <CommunityRow eyebrow="Kalbe Kalbe" title="Çok Beğenilenler" items={liked.items} href="/cok-begenilenler" />
      <CommunityRow eyebrow="Konuşulanlar" title="Çok Yorumlananlar" items={commented.items} href="/cok-yorumlananlar" />

      {/* Editöryel mood satırları */}
      {moodRows.map(({ mood, picks }) =>
        picks.total > 0 ? (
          <CommunityRow
            key={mood.id}
            eyebrow={mood.kind}
            title={`${mood.emoji ? mood.emoji + " " : ""}${mood.name}`}
            items={picks.items}
            href={`/mod/${mood.slug}`}
          />
        ) : null
      )}

      {/* Site geneli yorum duvarı */}
      <SiteWall initialComments={wall} />
    </div>
  );
}
