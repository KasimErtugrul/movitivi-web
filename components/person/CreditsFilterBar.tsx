import Link from "next/link";
import { type CreditParams, buildCreditsUrl, type SortField } from "@/lib/person-filters";

interface CreditsFilterBarProps {
  personId: number;
  params: CreditParams;
  genres: { id: number; label: string }[];
}

const SORT_OPTIONS: { id: SortField; label: string }[] = [
  { id: "ad", label: "Ad" },
  { id: "yil", label: "Yıl" },
  { id: "yas", label: "Yaş" },
  { id: "puan", label: "Puan" },
  { id: "karakter", label: "Karakter" },
];

const ROLE_OPTIONS: { id: CreditParams["role"]; label: string }[] = [
  { id: "tumu", label: "Tümü" },
  { id: "onu", label: "Kamera Önü" },
  { id: "arkasi", label: "Kamera Arkası" },
];

/** Sıralama alanına göre yön seçenekleri: her alan için okunabilir etiketler. */
function directionOptions(sort: SortField): { id: CreditParams["dir"]; label: string }[] {
  switch (sort) {
    case "ad":
    case "karakter":
      return [
        { id: "artan", label: "A → Z" },
        { id: "azalan", label: "Z → A" },
      ];
    case "yil":
      return [
        { id: "artan", label: "Eskiden Yeniye" },
        { id: "azalan", label: "Yeniden Eskiye" },
      ];
    case "yas":
      return [
        { id: "artan", label: "Küçükten Büyüğe" },
        { id: "azalan", label: "Büyükten Küçüğe" },
      ];
    case "puan":
      return [
        { id: "artan", label: "Düşük Puan" },
        { id: "azalan", label: "Yüksek Puan" },
      ];
  }
}

function Chip({ href, active, children }: { href: string; active: boolean; children: string }) {
  return (
    <Link
      href={href}
      className={`rounded-xl px-3 py-1 text-xs font-bold transition ${
        active
          ? "bg-amber-400 text-zinc-950"
          : "bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="w-16 shrink-0 text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

/** Filmografi filtre çubuğu: her seçenek SEO dostu link olarak işlenir. */
export function CreditsFilterBar({ personId, params, genres }: CreditsFilterBarProps) {
  const withSort = (patch: Partial<CreditParams>) =>
    buildCreditsUrl(personId, { ...params, ...patch });

  return (
    <div className="animate-fade-up space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
      <Group label="Sırala">
        {SORT_OPTIONS.map((option) => (
          <Chip key={option.id} href={withSort({ sort: option.id })} active={params.sort === option.id}>
            {option.label}
          </Chip>
        ))}
      </Group>

      <Group label="Yön">
        {directionOptions(params.sort).map((option) => (
          <Chip key={option.id} href={withSort({ dir: option.id })} active={params.dir === option.id}>
            {option.label}
          </Chip>
        ))}
      </Group>

      <Group label="Rol">
        {ROLE_OPTIONS.map((option) => (
          <Chip key={option.id} href={withSort({ role: option.id })} active={params.role === option.id}>
            {option.label}
          </Chip>
        ))}
      </Group>

      {genres.length > 0 && (
        <Group label="Tür">
          <Chip href={withSort({ genreId: null })} active={params.genreId === null}>
            Tümü
          </Chip>
          {genres.map((genre) => (
            <Chip
              key={genre.id}
              href={withSort({ genreId: genre.id })}
              active={params.genreId === genre.id}
            >
              {genre.label}
            </Chip>
          ))}
        </Group>
      )}
    </div>
  );
}
