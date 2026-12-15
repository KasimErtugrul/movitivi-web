import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { episodeCrewGroups } from "@/lib/episode";
import type { Credits } from "@/lib/tmdb/detail-types";

/** Bölümün arkasındaki ekip: yönetmen, senaryo, kurgu gibi görev etiketleriyle. */
export function EpisodeCrew({ credits }: { credits?: Credits }) {
  const groups = episodeCrewGroups(credits?.crew);
  if (groups.length === 0) return null;

  return (
    <section className="animate-fade-up space-y-5">
      <SectionHeading
        eyebrow="Arkasındakiler"
        title="Ekip"
        aside={<span className="text-xs text-zinc-500">{groups.length} görev</span>}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {groups.map((group) => (
          <div
            key={group.label}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <div className="text-[11px] font-bold tracking-widest text-zinc-500 uppercase">
              {group.label}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {group.people.map((person) => (
                <Link
                  key={`${group.label}-${person.id}`}
                  href={`/person/${person.id}`}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300 transition hover:border-amber-400/40 hover:text-amber-300"
                >
                  {person.name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
