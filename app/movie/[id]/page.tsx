import { MediaDetailClient } from "@/components/detail/MediaDetailClient";
import { getMovieFullDetail } from "@/lib/tmdb";
import { notFound } from "next/navigation";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

export default async function MovieDetailPage({ params }: MoviePageProps) {
  const { id } = await params;

  const movie = await getMovieFullDetail(id).catch(() => null);
  if (!movie) notFound();

  return <MediaDetailClient media={movie} mediaType="movie" />;
}
