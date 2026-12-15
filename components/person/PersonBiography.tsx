"use client";

import { useState } from "react";

/** Biyografi: uzun metin varsayılan olarak kırpılır, genişletilip daraltılabilir. */
export function PersonBiography({ biography }: { biography?: string }) {
  const [expanded, setExpanded] = useState(false);
  if (!biography) return null;

  return (
    <section className="animate-fade-up space-y-4">
      <h2 className="text-xl font-black text-white">Biyografi</h2>
      <p
        className={`whitespace-pre-line leading-relaxed text-zinc-300 ${
          expanded ? "" : "line-clamp-5"
        }`}
      >
        {biography}
      </p>
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className="cursor-pointer text-xs font-bold text-amber-400 transition hover:text-amber-300"
      >
        {expanded ? "Daha az göster" : "Devamını oku"}
      </button>
    </section>
  );
}
