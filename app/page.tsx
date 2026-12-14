import { HomeHero } from "@/components/home/HomeHero";
import { HomeRow } from "@/components/home/HomeRow";
import {
  getAiringTodayTv,
  getNowPlayingMovies,
  getOnTheAirTv,
  getPopularMovies,
  getPopularTv,
  getTopRatedMovies,
  getTopRatedTv,
  getUpcomingMovies,
} from "@/lib/tmdb";

export default async function HomePage() {
  // Film ve dizi listeleri dönüşümlü dizilecek; tek liste düşerse şerit gizlenir.
  const [nowPlaying, airingToday, popularMovies, popularTv, topRatedMovies, topRatedTv, upcoming, onTheAir] =
    await Promise.all([
      getNowPlayingMovies(),
      getAiringTodayTv(),
      getPopularMovies(),
      getPopularTv(),
      getTopRatedMovies(),
      getTopRatedTv(),
      getUpcomingMovies(),
      getOnTheAirTv(),
    ]);

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <HomeHero items={nowPlaying.slice(0, 6)} />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        <HomeRow
          eyebrow="Vizyonda"
          title="Vizyondaki Filmler"
          items={nowPlaying}
        />
        <HomeRow
          eyebrow="Bugün Ekranlarda"
          title="Bugün Yayında Olan Diziler"
          items={airingToday}
          mediaType="tv"
        />
        <HomeRow
          eyebrow="En Çok İzlenenler"
          title="Popüler Filmler"
          items={popularMovies}
        />
        <HomeRow
          eyebrow="Dizi Dünyası"
          title="Popüler Diziler"
          items={popularTv}
          mediaType="tv"
        />
        <HomeRow
          eyebrow="Zirvedekiler"
          title="En Yüksek Puanlı Filmler"
          items={topRatedMovies}
        />
        <HomeRow
          eyebrow="Sezonun Favorileri"
          title="En Yüksek Puanlı Diziler"
          items={topRatedTv}
          mediaType="tv"
        />
        <HomeRow
          eyebrow="Perdeye Geliyor"
          title="Yakında Vizyonda"
          items={upcoming}
          upcoming
        />
        <HomeRow
          eyebrow="Şu An Yayında"
          title="Yayındaki Diziler"
          items={onTheAir}
          mediaType="tv"
        />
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
  );
}
