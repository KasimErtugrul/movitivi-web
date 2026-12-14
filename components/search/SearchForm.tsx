"use client";

interface SearchFormProps {
  query: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
}

const SUGGESTIONS = ["Brad Pitt", "Dune", "Fight Club", "Oppenheimer", "Dark"];

export function SearchForm({ query, onChange, onSubmit }: SearchFormProps) {
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(query);
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Örn: Brad Pitt, Dune, Inception, Breaking Bad..."
            aria-label="Film, dizi veya kişi ara"
            className="w-full rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-4 text-base text-white placeholder-zinc-500 backdrop-blur-md transition focus:border-amber-400 focus:bg-white/[0.07] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onSubmit("")}
              className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer rounded-lg px-2 py-1 text-xs text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              Temizle ✕
            </button>
          )}
        </div>

        <button
          type="submit"
          className="cursor-pointer rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-7 py-4 text-sm font-extrabold text-zinc-950 shadow-lg shadow-amber-400/20 transition hover:-translate-y-0.5 hover:shadow-amber-400/40"
        >
          Ara
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-zinc-500">Popüler aramalar:</span>
        {SUGGESTIONS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onSubmit(tag)}
            className="cursor-pointer rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-zinc-300 transition hover:border-amber-400/50 hover:text-amber-300"
          >
            {tag}
          </button>
        ))}
      </div>
    </>
  );
}
