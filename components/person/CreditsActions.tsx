import Link from "next/link";

interface CreditsActionsProps {
  personId: number;
}

/** Kariyer Yolculuğu başlığındaki Filtre / İstatistik kısayolları. */
export function CreditsActions({ personId }: CreditsActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={`/person/${personId}/filmler`}
        className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-zinc-100 transition-all hover:-translate-y-0.5 hover:border-amber-400/60 hover:bg-amber-400 hover:text-zinc-950"
      >
        ⚙︎ Filtrele
      </Link>
      <Link
        href={`/person/${personId}/istatistik`}
        className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-zinc-100 transition-all hover:-translate-y-0.5 hover:border-amber-400/60 hover:bg-amber-400 hover:text-zinc-950"
      >
        ▤ İstatistik
      </Link>
    </div>
  );
}
