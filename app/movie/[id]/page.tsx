import type { Metadata } from "next";
import { MediaDetailClient } from "@/components/detail/MediaDetailClient";
import { getMovieFullDetail } from "@/lib/tmdb";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import { notFound } from "next/navigation";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

// getMovieFullDetail aynı isteği yapar; Next fetch cache sayesinde
// sayfa render'ıyla tek istek olarak dedupe edilir.
export async function generateMetadata({
  params,
}: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovieFullDetail(id).catch(() => null);
  if (!movie) return { title: "Film bulunamadı" };

  const title = movie.title || movie.original_title || "Film";
  const year = movie.release_date?.slice(0, 4);
  const label = year ? `${title} (${year})` : title;
  const description = movie.overview?.slice(0, 180) || undefined;
  const poster = getTmdbImageUrl(movie.poster_path, "w780") ?? undefined;

  return {
    title: label,
    description,
    alternates: { canonical: `/movie/${id}` },
    openGraph: {
      title: label,
      description,
      images: poster ? [poster] : undefined,
      type: "video.movie",
    },
    twitter: {
      title: label,
      description,
      images: poster ? [poster] : undefined,
    },
  };
}

export default async function MovieDetailPage({ params }: MoviePageProps) {
  const { id } = await params;

  const movie = await getMovieFullDetail(id).catch(() => null);
  if (!movie) notFound();

  const title = movie.title || movie.original_title || "Film";
  const poster = getTmdbImageUrl(movie.poster_path, "w780");

  // Google için yapısal veri: aramada puan ve posterle zengin sonuç.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: title,
    image: poster,
    description: movie.overview,
    datePublished: movie.release_date,
    ...(movie.vote_average && movie.vote_count
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: movie.vote_average.toFixed(1),
            bestRating: "10",
            ratingCount: movie.vote_count,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MediaDetailClient media={movie} mediaType="movie" />
    </>
  );
}
