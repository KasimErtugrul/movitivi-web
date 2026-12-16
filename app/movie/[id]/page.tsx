import { MediaDetailClient } from "@/components/detail/MediaDetailClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { getMovieFullDetail } from "@/lib/tmdb";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  movieJsonLd,
  truncate,
  yearOf,
} from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovieFullDetail(id).catch(() => null);
  if (!movie) {
    return buildPageMetadata({
      title: "Film bulunamadı",
      description: "Aradığınız film MoviTivi'de bulunamadı.",
      path: `/movie/${id}`,
    });
  }

  const title = movie.title ?? movie.original_title ?? "Film";
  const year = yearOf(movie.release_date);
  const description =
    truncate(movie.overview, 160) ||
    truncate(movie.tagline, 160) ||
    `${title}${year ? ` (${year})` : ""} — puanı, fragmanı, oyuncu kadrosu ve benzer filmler MoviTivi'de.`;

  return buildPageMetadata({
    title: year ? `${title} (${year})` : title,
    description,
    path: `/movie/${movie.id}`,
    images: [
      movie.backdrop_path ?? movie.poster_path ?? "",
    ].filter(Boolean) as string[],
    ogType: "video.movie",
    publishedTime: movie.release_date,
  });
}

export default async function MovieDetailPage({ params }: MoviePageProps) {
  const { id } = await params;

  const movie = await getMovieFullDetail(id).catch(() => null);
  if (!movie) notFound();

  const title = movie.title ?? movie.original_title ?? "Film";
  const year = yearOf(movie.release_date);
  const directors = (movie.credits?.crew ?? [])
    .filter((member) => member.job === "Director")
    .map((member) => member.name);
  const trailerKey =
    movie.videos?.results?.find(
      (video) => video.type === "Trailer" && video.site === "YouTube"
    )?.key ?? null;

  return (
    <>
      <JsonLd
        data={[
          movieJsonLd({
            id: movie.id,
            title,
            overview: movie.overview ?? movie.tagline,
            posterPath: movie.poster_path,
            backdropPath: movie.backdrop_path,
            releaseDate: movie.release_date,
            runtime: movie.runtime,
            genres: movie.genres,
            vote_average: movie.vote_average,
            vote_count: movie.vote_count,
            cast: movie.credits?.cast?.slice(0, 12),
            directors,
            trailerKey,
          }),
          breadcrumbJsonLd([
            { name: "Ana Sayfa", path: "/" },
            { name: year ? `${title} (${year})` : title, path: `/movie/${movie.id}` },
          ]),
        ]}
      />
      <MediaDetailClient media={movie} mediaType="movie" />
    </>
  );
}
