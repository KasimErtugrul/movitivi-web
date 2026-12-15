import { CastSection } from "@/components/detail/CastSection";
import { EpisodeCrew } from "@/components/episode/EpisodeCrew";
import { EpisodeHero } from "@/components/episode/EpisodeHero";
import { EpisodeMedia } from "@/components/episode/EpisodeMedia";
import { getEpisodeDetail, getTvLite } from "@/lib/tmdb";
import { episodeTitle } from "@/lib/episode";
import type { Credits, Images } from "@/lib/tmdb/detail-types";
import { notFound } from "next/navigation";

interface EpisodePageProps {
  params: Promise<{ id: string; season: string; episode: string }>;
}

export default async function EpisodePage({ params }: EpisodePageProps) {
  const { id, season, episode } = await params;

  const [episodeDetail, show] = await Promise.all([
    getEpisodeDetail(id, season, episode).catch(() => null),
    getTvLite(id).catch(() => null),
  ]);
  if (!episodeDetail) notFound();

  const title = episodeTitle(episodeDetail);
  const castCredits: Credits = { cast: episodeDetail.credits?.cast ?? [], crew: [] };
  const guestCredits: Credits = { cast: episodeDetail.credits?.guest_stars ?? [], crew: [] };
  const images: Images = {
    backdrops: episodeDetail.images?.stills ?? [],
    posters: [],
    logos: [],
  };

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <EpisodeHero
        episode={episodeDetail}
        showId={id}
        seasonNumber={season}
        showName={show?.name}
      />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        <EpisodeCrew credits={episodeDetail.credits} />
        <CastSection credits={castCredits} eyebrow="Bu Bölümde" title="Oyuncular" />
        <CastSection credits={guestCredits} eyebrow="Sürpriz İsimler" title="Konuk Oyuncular" />
        <EpisodeMedia images={images} videos={episodeDetail.videos?.results} title={title} />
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
