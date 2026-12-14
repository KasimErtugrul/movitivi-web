import { NextRequest, NextResponse } from "next/server";
import {
  EMPTY_SEARCH_RESPONSE,
  parsePage,
  parseSearchType,
  searchMedia,
} from "@/lib/tmdb";

// GET /api/search?q=dune&type=movie&page=2
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const q = (params.get("q") ?? "").trim();

  if (!q) {
    return NextResponse.json(EMPTY_SEARCH_RESPONSE);
  }

  try {
    const data = await searchMedia(
      q,
      parsePage(params.get("page")),
      parseSearchType(params.get("type"))
    );
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Arama sırasında hata oluştu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
