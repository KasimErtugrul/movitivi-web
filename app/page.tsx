import { HomeHero } from "@/components/home/HomeHero";
import { HomeRow } from "@/components/home/HomeRow";
import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
} from "@/lib/tmdb";

export default async function HomePage() {
  const [nowPlaying, popular, topRated, upcoming] = await Promise.all([
    getNowPlayingMovies(),
    getPopularMovies(),
    getTopRatedMovies(),
    getUpcomingMovies(),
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
          eyebrow="En Çok İzlenenler"
          title="Popüler Filmler"
          items={popular}
        />
        <HomeRow
          eyebrow="Zirvedekiler"
          title="En Yüksek Puanlılar"
          items={topRated}
        />
        <HomeRow
          eyebrow="Perdeye Geliyor"
          title="Yakında Vizyonda"
          items={upcoming}
          upcoming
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
