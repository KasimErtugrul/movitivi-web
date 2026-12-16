import { CastSection } from "@/components/detail/CastSection";
import { EpisodeCrew } from "@/components/episode/EpisodeCrew";
import { EpisodeHero } from "@/components/episode/EpisodeHero";
import { EpisodeMedia } from "@/components/episode/EpisodeMedia";
import { JsonLd } from "@/components/seo/JsonLd";
import { getEpisodeDetail, getTvLite } from "@/lib/tmdb";
import { episodeTitle } from "@/lib/episode";
import { episodeDirectors, episodeWriters } from "@/lib/season";
import { breadcrumbJsonLd, buildPageMetadata, episodeJsonLd, truncate } from "@/lib/seo";
import type { Credits, Images } from "@/lib/tmdb/detail-types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface EpisodePageProps {
  params: Promise<{ id: string; season: string; episode: string }>;
}

export async function generateMetadata({
  params,
}: EpisodePageProps): Promise<Metadata> {
  const { id, season, episode } = await params;
  const [episodeDetail, show] = await Promise.all([
    getEpisodeDetail(id, season, episode).catch(() => null),
    getTvLite(id).catch(() => null),
  ]);
  if (!episodeDetail) {
    return buildPageMetadata({
      title: "Bölüm bulunamadı",
      description: "Aradığınız bölüm MoviTivi'de bulunamadı.",
      path: `/tv/${id}/season/${season}/episode/${episode}`,
    });
  }

  const showName = show?.name ?? show?.original_name ?? "Dizi";
  const title = episodeTitle(episodeDetail);
  const description =
    truncate(episodeDetail.overview, 160) ||
    `${showName} — ${title} konuk oyuncuları, yönetmeni ve özeti MoviTivi'de.`;

  return buildPageMetadata({
    title: `${showName}: ${title}`,
    description,
    path: `/tv/${id}/season/${season}/episode/${episode}`,
    images: [episodeDetail.still_path ?? ""].filter(Boolean) as string[],
    ogType: "video.episode",
    publishedTime: episodeDetail.air_date ?? undefined,
  });
}

export default async function EpisodePage({ params }: EpisodePageProps) {
  const { id, season, episode } = await params;

  const [episodeDetail, show] = await Promise.all([
    getEpisodeDetail(id, season, episode).catch(() => null),
    getTvLite(id).catch(() => null),
  ]);
  if (!episodeDetail) notFound();

  const showName = show?.name ?? show?.original_name ?? "Dizi";
  const title = episodeTitle(episodeDetail);
  const castCredits: Credits = { cast: episodeDetail.credits?.cast ?? [], crew: [] };
  const guestCredits: Credits = { cast: episodeDetail.credits?.guest_stars ?? [], crew: [] };
  const images: Images = {
    backdrops: episodeDetail.images?.stills ?? [],
    posters: [],
    logos: [],
  };

  return (
    <>
      <JsonLd
        data={[
          episodeJsonLd({
            showId: Number(id),
            showName,
            seasonNumber: episodeDetail.season_number,
            episodeNumber: episodeDetail.episode_number,
            name: `${showName} — ${title}`,
            overview: episodeDetail.overview,
            airDate: episodeDetail.air_date,
            stillPath: episodeDetail.still_path,
            vote_average: episodeDetail.vote_average,
            vote_count: episodeDetail.vote_count,
            directors: episodeDirectors(episodeDetail),
            writers: episodeWriters(episodeDetail),
          }),
          breadcrumbJsonLd([
            { name: "Ana Sayfa", path: "/" },
            { name: showName, path: `/tv/${id}` },
            {
              name: title,
              path: `/tv/${id}/season/${season}/episode/${episode}`,
            },
          ]),
        ]}
      />
      <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
        <EpisodeHero
          episode={episodeDetail}
          showId={id}
          seasonNumber={season}
          showName={showName}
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
    </>
  );
}
