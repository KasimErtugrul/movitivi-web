import { MyRecommendations } from "@/components/recommend/MyRecommendations";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tavsiyelerim" };

export default function MyRecommendationsPage() {
  return (
    <main className="min-h-screen bg-[#070709] px-4 py-10 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Hesap
          </div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">Tavsiyelerim</h1>
        </div>
        <MyRecommendations />
      </div>
    </main>
  );
}
