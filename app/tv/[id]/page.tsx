import { TvDetailClient } from "@/components/tv/TvDetailClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { getTvDetail } from "@/lib/tmdb";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  truncate,
  tvJsonLd,
  yearOf,
} from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface TvPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: TvPageProps): Promise<Metadata> {
  const { id } = await params;
  const show = await getTvDetail(id).catch(() => null);
  if (!show) {
    return buildPageMetadata({
      title: "Dizi bulunamadı",
      description: "Aradığınız dizi MoviTivi'de bulunamadı.",
      path: `/tv/${id}`,
    });
  }

  const name = show.name ?? show.original_name ?? "Dizi";
  const year = yearOf(show.first_air_date);
  const description =
    truncate(show.overview, 160) ||
    truncate(show.tagline, 160) ||
    `${name}${year ? ` (${year})` : ""} — sezonları, bölümleri, oyuncuları ve puanı MoviTivi'de.`;

  return buildPageMetadata({
    title: year ? `${name} (${year})` : name,
    description,
    path: `/tv/${show.id}`,
    images: [show.backdrop_path ?? show.poster_path ?? ""].filter(
      Boolean
    ) as string[],
    ogType: "video.tv_show",
    publishedTime: show.first_air_date,
  });
}

export default async function TvDetailPage({ params }: TvPageProps) {
  const { id } = await params;

  const show = await getTvDetail(id).catch(() => null);
  if (!show) notFound();

  const name = show.name ?? show.original_name ?? "Dizi";

  return (
    <>
      <JsonLd
        data={[
          tvJsonLd({
            id: show.id,
            name,
            overview: show.overview ?? show.tagline,
            posterPath: show.poster_path,
            backdropPath: show.backdrop_path,
            firstAirDate: show.first_air_date,
            lastAirDate: show.last_air_date,
            genres: show.genres,
            numberOfSeasons: show.number_of_seasons,
            numberOfEpisodes: show.number_of_episodes,
            vote_average: show.vote_average,
            vote_count: show.vote_count,
            creators: show.created_by?.map((creator) => creator.name),
            cast: show.credits?.cast?.slice(0, 12),
          }),
          breadcrumbJsonLd([
            { name: "Ana Sayfa", path: "/" },
            { name: name, path: `/tv/${show.id}` },
          ]),
        ]}
      />
      <TvDetailClient show={show} />
    </>
  );
}
