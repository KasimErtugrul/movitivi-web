import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  /** Sağ tarafa konan aksiyon/sekme alanı. */
  aside?: ReactNode;
}

export function SectionHeading({ eyebrow, title, aside }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">
          {eyebrow}
        </span>
        <h2 className="mt-1 text-2xl font-black text-white">{title}</h2>
      </div>
      {aside}
    </div>
  );
}
