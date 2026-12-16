import { HomeHero } from "@/components/home/HomeHero";
import { HomeTabs } from "@/components/home/HomeTabs";
import { JsonLd } from "@/components/seo/JsonLd";
import type { HomeTab } from "@/lib/home-list-types";
import { homeSectionDefs } from "@/lib/home-lists";
import { websiteJsonLd, SITE_DESCRIPTION, buildPageMetadata } from "@/lib/seo";
import { getNowPlayingMovies } from "@/lib/tmdb";
import type { Metadata } from "next";

interface HomePageProps {
  searchParams: Promise<{ sekme?: string }>;
}

export const metadata: Metadata = buildPageMetadata({
  title: "MoviTivi — Film, Dizi ve Oyuncu Keşfet",
  rawTitle: true,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default async function HomePage({ searchParams }: HomePageProps) {
  // Hero sunucuda çekilir; şeritler istemcide lazy yüklenir.
  const [nowPlaying, params] = await Promise.all([
    getNowPlayingMovies(),
    searchParams,
  ]);
  const initialTab: HomeTab =
    params.sekme === "tv"
      ? "tv"
      : params.sekme === "turkish"
        ? "turkish"
        : "movie";

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
        <HomeHero items={nowPlaying.results.slice(0, 6)} />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* key: navbar üzerinden /?sekme=... geçişinde sekmeyi yeniden mount eder */}
        <HomeTabs key={initialTab} initialTab={initialTab} sections={homeSectionDefs()} />
      </div>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-zinc-500">
        Veri kaynağı:{" "}
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="transition hover:text-amber-300"
        >
          TMDB
        </a>{" "}
        — Bu site TMDB API hizmetini kullanır ancak TMDB tarafından onaylanmamıştır
        veya sertifikalanmamıştır.
      </footer>
      </main>
    </>
  );
}
