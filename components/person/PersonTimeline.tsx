import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ageAt, groupCreditsByYear, type PersonCredit } from "@/lib/person";
import { formatDateTr } from "@/lib/format";
import { getTmdbImageUrl } from "@/lib/tmdb/images";

const MEDIA_BADGE = {
  movie: { label: "Film", className: "bg-amber-400/15 text-amber-300" },
  tv: { label: "Dizi", className: "bg-sky-400/15 text-sky-300" },
};

interface TimelineProps {
  credits: PersonCredit[];
  birthday?: string | null;
}

function ageLabel(credit: PersonCredit, birthday?: string | null): string | null {
  if (!birthday || !credit.date) return null;
  const age = ageAt(birthday, credit.date);
  return age === null ? null : `${age} yaşında`;
}

function TimelineItem({ credit, birthday }: { credit: PersonCredit; birthday?: string | null }) {
  const badge = MEDIA_BADGE[credit.mediaType];
  const poster = getTmdbImageUrl(credit.posterPath, "w342");
  const age = ageLabel(credit, birthday);

  return (
    <li>
      <Link
        href={`/${credit.mediaType}/${credit.id}`}
        className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-2.5 transition hover:border-amber-400/40 hover:bg-white/[0.06]"
      >
        <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
          {poster ? (
            <Image src={poster} alt={credit.title} fill sizes="44px" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-[9px] text-zinc-600">—</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="line-clamp-1 text-sm font-bold text-zinc-100 transition-colors group-hover:text-amber-300">
            {credit.title}
          </div>
          <div className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
            {credit.roles.length > 0 && `${credit.roles.join(" • ")} · `}
            {formatDateTr(credit.date) ?? "Tarih belirsiz"}
            {credit.episodeCount ? ` • ${credit.episodeCount} bölüm` : ""}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${badge.className}`}>
            {badge.label}
          </span>
          {age && <span className="text-[11px] font-bold text-amber-400">{age}</span>}
          {(credit.rating ?? 0) > 0 && (
            <span className="text-[11px] text-zinc-500">★ {credit.rating!.toFixed(1)}</span>
          )}
        </div>
      </Link>
    </li>
  );
}

/** Kariyer zaman çizelgesi: yıl başlıkları + o yıl çekilen yapımlar ve yaş bilgisi. */
export function PersonTimeline({ credits, birthday }: TimelineProps) {
  if (credits.length === 0) return null;
  const groups = groupCreditsByYear(credits);

  return (
    <section className="animate-fade-up space-y-8">
      <SectionHeading
        eyebrow="Kariyer"
        title="Yapım Kronolojisi"
        aside={<span className="text-xs text-zinc-500">{credits.length} yapım</span>}
      />
      <div className="relative ml-3 space-y-10 border-l border-white/10 pl-8">
        {groups.map((group) => (
          <div key={group.year ?? "tarihsiz"} className="relative">
            <span className="absolute -left-[41px] top-1.5 flex h-4 w-4 rounded-full bg-amber-400 ring-4 ring-amber-400/20" />
            <h3 className="text-xl font-black text-white">{group.year ?? "Tarih Belirsiz"}</h3>
            <ul className="mt-4 space-y-2">
              {group.items.map((credit) => (
                <TimelineItem key={`${credit.mediaType}-${credit.id}`} credit={credit} birthday={birthday} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
