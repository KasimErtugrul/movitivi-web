"use client";

import type { SearchType } from "@/lib/tmdb/types";

const TABS: { id: SearchType; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "movie", label: "Filmler" },
  { id: "tv", label: "Diziler" },
  { id: "person", label: "Kişiler" },
  { id: "collection", label: "Koleksiyonlar" },
  { id: "company", label: "Şirketler" },
  { id: "keyword", label: "Etiketler" },
];

interface FilterTabsProps {
  active: SearchType;
  onChange: (type: SearchType) => void;
}

export function FilterTabs({ active, onChange }: FilterTabsProps) {
  return (
    <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
            active === tab.id
              ? "bg-amber-400 text-zinc-950"
              : "text-zinc-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
