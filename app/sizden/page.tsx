import { CommunityList, LIST_PAGE_SIZE } from "@/components/community/CommunityList";
import { getApprovedRecommendations } from "@/lib/queries/community";
import type { Metadata } from "next";

export const revalidate = 180;

export const metadata: Metadata = { title: "Sizden!" };

export default async function SizdenPage({
  searchParams,
}: {
  searchParams: Promise<{ sayfa?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.sayfa) || 1);
  const { items, total } = await getApprovedRecommendations(
    LIST_PAGE_SIZE,
    (page - 1) * LIST_PAGE_SIZE
  );

  return (
    <main className="min-h-screen bg-[#070709] text-zinc-100 selection:bg-amber-400 selection:text-zinc-950">
      <CommunityList
        eyebrow="Topluluk Tavsiyeleri"
        title="Sizden!"
        description="Üyelerin gönderdiği ve onaylanan tavsiyeler."
        currentPage={page}
        total={total}
        items={[]}
        recommendations={items}
        basePath="/sizden"
      />
    </main>
  );
}
