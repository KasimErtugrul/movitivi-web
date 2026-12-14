import { MediaDetailClient } from "@/components/detail/MediaDetailClient";
import { getTvFullDetail } from "@/lib/tmdb";
import { notFound } from "next/navigation";

interface TvPageProps {
  params: Promise<{ id: string }>;
}

export default async function TvDetailPage({ params }: TvPageProps) {
  const { id } = await params;

  const show = await getTvFullDetail(id).catch(() => null);
  if (!show) notFound();

  return <MediaDetailClient media={show} mediaType="tv" />;
}
