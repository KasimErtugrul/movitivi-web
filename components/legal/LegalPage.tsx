import type { Metadata } from "next";
import { CONSENT_PRIVACY_VERSION } from "@/lib/community/format";

// KVKK gereği hukuk metinleri için YER TUTUCU sayfalar — içerik hukukçu tarafından
// doldurulacak. Sürüm sabitleri lib/community/format.ts içinde tutulur.

interface LegalPageProps {
  title: string;
  slug: string;
  intro: string;
  sections: { heading: string; body: string }[];
}

export function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <main className="min-h-screen bg-[#070709] px-4 py-10 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold tracking-widest text-amber-300 uppercase">
            Yer Tutucu Metin
          </div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">{title}</h1>
          <p className="text-sm leading-relaxed text-zinc-400">{intro}</p>
        </div>
        <div className="space-y-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          {sections.map((s) => (
            <section key={s.heading} className="space-y-2">
              <h2 className="text-lg font-black text-white">{s.heading}</h2>
              <p className="text-sm leading-relaxed text-zinc-300">{s.body}</p>
            </section>
          ))}
          <p className="rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
            <b>ÖNEMLİ:</b> Bu sayfa bir yer tutucudur ve yayına alınmadan önce düzenlenmiş
            nihai hukuki metniyle değiştirilmelidir. Metin sürümü: {CONSENT_PRIVACY_VERSION}.
          </p>
        </div>
      </div>
    </main>
  );
}

export function legalMetadata(title: string): Metadata {
  return { title };
}
