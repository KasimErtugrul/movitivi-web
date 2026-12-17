import { RecommendationForm } from "@/components/recommend/RecommendationForm";
import { getServerUser } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tavsiye Gönder" };

export default async function RecommendPage() {
  const user = await getServerUser();

  return (
    <main className="min-h-screen bg-[#070709] px-4 py-10 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Topluluk
          </div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">Tavsiye Gönder</h1>
          <p className="text-sm text-zinc-400">
            Sevdiğin bir film/diziyi öner; admin onayından sonra “Sizden!” bölümünde yayınlanır.
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <RecommendationForm loggedIn={Boolean(user)} />
        </div>
      </div>
    </main>
  );
}
