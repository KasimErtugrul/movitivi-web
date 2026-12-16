import type { Metadata } from "next";
import { TvDetailClient } from "@/components/tv/TvDetailClient";
import { getTvDetail } from "@/lib/tmdb";
import { getTmdbImageUrl } from "@/lib/tmdb/images";
import { notFound } from "next/navigation";

interface TvPageProps {
  params: Promise<{ id: string }>;
}

// getTvDetail aynı isteği yapar; Next fetch cache ile dedupe edilir.
export async function generateMetadata({
  params,
}: TvPageProps): Promise<Metadata> {
  const { id } = await params;
  const show = await getTvDetail(id).catch(() => null);
  if (!show) return { title: "Dizi bulunamadı" };

  const title = show.name || show.original_name || "Dizi";
  const year = show.first_air_date?.slice(0, 4);
  const label = year ? `${title} (${year})` : title;
  const description = show.overview?.slice(0, 180) || undefined;
  const poster = getTmdbImageUrl(show.poster_path, "w780") ?? undefined;

  return {
    title: label,
    description,
    alternates: { canonical: `/tv/${id}` },
    openGraph: {
      title: label,
      description,
      images: poster ? [poster] : undefined,
      type: "video.tv_show",
    },
    twitter: {
      title: label,
      description,
      images: poster ? [poster] : undefined,
    },
  };
}

export default async function TvDetailPage({ params }: TvPageProps) {
  const { id } = await params;

  const show = await getTvDetail(id).catch(() => null);
  if (!show) notFound();

  const title = show.name || show.original_name || "Dizi";
  const poster = getTmdbImageUrl(show.poster_path, "w780");

  // Google için yapısal veri: aramada puan ve posterle zengin sonuç.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: title,
    image: poster,
    description: show.overview,
    datePublished: show.first_air_date,
    ...(show.vote_average && show.vote_count
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: show.vote_average.toFixed(1),
            bestRating: "10",
            ratingCount: show.vote_count,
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
      <TvDetailClient show={show} />
    </>
  );
}
