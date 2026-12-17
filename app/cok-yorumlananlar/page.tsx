import { CommunityList, LIST_PAGE_SIZE } from "@/components/community/CommunityList";
import { getTitleCardsBy } from "@/lib/queries/community";
import type { Metadata } from "next";

export const revalidate = 180;

export const metadata: Metadata = { title: "Çok Yorumlananlar" };

export default async function CokYorumlananlarPage({
  searchParams,
}: {
  searchParams: Promise<{ sayfa?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.sayfa) || 1);
  const { items, total } = await getTitleCardsBy(
    "comment_count",
    LIST_PAGE_SIZE,
    (page - 1) * LIST_PAGE_SIZE
  );

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <CommunityList
        eyebrow="Topluluk"
        title="Çok Yorumlananlar"
        description="En çok konuşulan içerikler."
        currentPage={page}
        total={total}
        items={items}
        basePath="/cok-yorumlananlar"
      />
    </main>
  );
}
