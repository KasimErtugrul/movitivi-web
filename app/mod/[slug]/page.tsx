import { CommunityList, LIST_PAGE_SIZE } from "@/components/community/CommunityList";
import { getMoodBySlug, getTitleCardsByMood } from "@/lib/queries/community";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const revalidate = 180;

interface MoodPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sayfa?: string }>;
}

export async function generateMetadata({ params }: MoodPageProps): Promise<Metadata> {
  const { slug } = await params;
  const mood = await getMoodBySlug(slug);
  if (!mood) return { title: "Mod bulunamadı" };
  return { title: `${mood.name} — Mod` };
}

export default async function MoodPage({ params, searchParams }: MoodPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const mood = await getMoodBySlug(slug);
  if (!mood) notFound();

  const page = Math.max(1, Number(query.sayfa) || 1);
  const { items, total } = await getTitleCardsByMood(slug, LIST_PAGE_SIZE, (page - 1) * LIST_PAGE_SIZE);

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <CommunityList
        eyebrow="Mod"
        title={`${mood.emoji ? mood.emoji + " " : ""}${mood.name}`}
        description={mood.description ?? undefined}
        currentPage={page}
        total={total}
        items={items}
        basePath={`/mod/${slug}`}
      />
    </main>
  );
}
