import { getHomeListDef, getHomeListItems } from "@/lib/home-lists";
import { NextRequest, NextResponse } from "next/server";

// GET /api/home-list?list=modern-sci-fi&page=1
// Ana sayfa şeritleri IntersectionObserver ile görünüme yaklaşınca bu rotayı çağırır.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const id = (params.get("list") ?? "").trim();

  if (!id || !getHomeListDef(id)) {
    return NextResponse.json(
      { error: "Bilinmeyen liste kimliği." },
      { status: 400 }
    );
  }

  const rawPage = Number(params.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 500 ? rawPage : 1;

  try {
    const results = await getHomeListItems(id, page);
    return NextResponse.json({ results });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Liste yüklenirken hata oluştu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
