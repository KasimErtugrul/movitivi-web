import Link from "next/link";
import { getAllMoods } from "@/lib/queries/community";
import type { Metadata } from "next";

export const revalidate = 300;

export const metadata: Metadata = { title: "Modlar" };

const KIND_LABELS: Record<string, string> = {
  mood: "Ruh Hali Modları",
  genre: "Türler",
  platform: "Platformlar",
  year: "Yıllar",
  type: "Tür (Film/Dizi)",
};

export default async function MoodsPage() {
  const moods = await getAllMoods();

  const groups = Object.keys(KIND_LABELS)
    .map((kind) => ({ kind, items: moods.filter((m) => m.kind === kind) }))
    .filter((g) => g.items.length > 0);

  return (
    <main className="min-h-screen bg-[#070709] px-4 py-10 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Keşfet
          </div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">Modunu Seç</h1>
          <p className="max-w-2xl text-sm text-zinc-400">
            Ruh haline, türe, platforma veya yıla göre içeriklere dal. Mod sayfalarında
            topluluğun yorumlarını ve tavsiyelerini bulursun.
          </p>
        </div>

        {groups.length === 0 && (
          <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-500">
            Modlar henüz eklenmemiş.
          </p>
        )}

        {groups.map((group) => (
          <section key={group.kind} className="space-y-4">
            <h2 className="text-lg font-black text-white">{KIND_LABELS[group.kind]}</h2>
            <div className="flex flex-wrap gap-2.5">
              {group.items.map((mood) => (
                <Link
                  key={mood.id}
                  href={`/mod/${mood.slug}`}
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-amber-400/60 hover:text-amber-300"
                >
                  {mood.emoji ? `${mood.emoji} ` : ""}
                  {mood.name}
                  {mood.is_featured && (
                    <span className="ml-1.5 text-[10px] font-bold text-amber-400">★</span>
                  )}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
