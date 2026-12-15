import { SeasonEpisodes } from "@/components/season/SeasonEpisodes";
import { SeasonHero } from "@/components/season/SeasonHero";
import { SeasonMedia } from "@/components/season/SeasonMedia";
import { getSeasonDetail, getTvLite } from "@/lib/tmdb";
import { seasonTitle } from "@/lib/season";
import type { Images } from "@/lib/tmdb/detail-types";
import { notFound } from "next/navigation";

interface SeasonPageProps {
  params: Promise<{ id: string; season: string }>;
}

export default async function SeasonPage({ params }: SeasonPageProps) {
  const { id, season } = await params;

  const [seasonDetail, show] = await Promise.all([
    getSeasonDetail(id, season).catch(() => null),
    getTvLite(id).catch(() => null),
  ]);
  if (!seasonDetail) notFound();

  const title = seasonTitle(seasonDetail);
  const images: Images = {
    backdrops: seasonDetail.images?.backdrops ?? [],
    posters: seasonDetail.images?.posters ?? [],
    logos: [],
  };

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <SeasonHero season={seasonDetail} showId={id} showName={show?.name} />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        <SeasonEpisodes episodes={seasonDetail.episodes} showId={id} />
        <SeasonMedia images={images} videos={seasonDetail.videos?.results} title={title} />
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
