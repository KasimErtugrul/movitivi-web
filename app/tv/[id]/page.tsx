import { TvDetailClient } from "@/components/tv/TvDetailClient";
import { getTvDetail } from "@/lib/tmdb";
import { notFound } from "next/navigation";

interface TvPageProps {
  params: Promise<{ id: string }>;
}

export default async function TvDetailPage({ params }: TvPageProps) {
  const { id } = await params;

  const show = await getTvDetail(id).catch(() => null);
  if (!show) notFound();

  return <TvDetailClient show={show} />;
}
