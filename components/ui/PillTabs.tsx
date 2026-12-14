"use client";

interface PillTabsProps<T extends string> {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}

export function PillTabs<T extends string>({ tabs, active, onChange }: PillTabsProps<T>) {
  return (
    <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition ${
            active === tab.id
              ? "bg-amber-400 text-zinc-950"
              : "text-zinc-300 hover:text-white"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
