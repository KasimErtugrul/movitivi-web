import { HomeHero } from "@/components/home/HomeHero";
import { HomeTabs } from "@/components/home/HomeTabs";
import { MovitiviHome } from "@/components/community/MovitiviHome";
import { JsonLd } from "@/components/seo/JsonLd";
import type { HomeTab } from "@/lib/home-list-types";
import { homeSectionDefs } from "@/lib/home-lists";
import { websiteJsonLd, SITE_DESCRIPTION, buildPageMetadata } from "@/lib/seo";
import { getNowPlayingMovies } from "@/lib/tmdb";
import type { Metadata } from "next";

// Topluluk ana sayfası ISR ile önbeklenir; TMDB sekmeleri fetch önbeklemeyle çalışır.
export const revalidate = 180;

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
  const params = await searchParams;

  // Filmler / Diziler sekmeleri (?sekme=...) — mevcut TMDB görünümü AYNEN korunur.
  if (params.sekme) {
    const initialTab: HomeTab =
      params.sekme === "tv"
        ? "tv"
        : params.sekme === "turkish"
          ? "turkish"
          : "movie";
    const nowPlaying = await getNowPlayingMovies();

    return (
      <>
        <JsonLd data={websiteJsonLd()} />
        <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
          <HomeHero items={nowPlaying.results.slice(0, 6)} />
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            {/* key: navbar üzerinden /?sekme=... geçişinde sekmeyi yeniden mount eder */}
            <HomeTabs key={initialTab} initialTab={initialTab} sections={homeSectionDefs()} />
          </div>
        </main>
      </>
    );
  }

  // Varsayılan ana sayfa: "MoviTivi Tavsiyesi" topluluk düzeni.
  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <JsonLd data={websiteJsonLd()} />
      <MovitiviHome />
    </main>
  );
}
