"use client";

import { Children, useRef, type ReactNode } from "react";

interface ScrollRowProps {
  children: ReactNode;
  /** Her kartın genişlik sınıfı; kartlar bu sarmalayıcı içinde kayar. */
  itemClassName?: string;
}

function ArrowButton({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: () => void;
}) {
  const side =
    direction === "left" ? "left-0 -translate-x-1/2" : "right-0 translate-x-1/2";

  return (
    <button
      type="button"
      aria-label={direction === "left" ? "Geri kaydır" : "İleri kaydır"}
      onClick={onClick}
      className={`absolute ${side} top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-zinc-950/85 text-lg text-zinc-100 shadow-xl backdrop-blur-md transition-all hover:border-amber-400/70 hover:bg-amber-400 hover:text-zinc-950 md:flex md:opacity-0 md:group-hover/row:opacity-100`}
    >
      {direction === "left" ? "‹" : "›"}
    </button>
  );
}

/**
 * Yatay kayan kart şeridi: oklar (masaüstünde hover'da) + snap destekli kaydırma.
 * Mobilde doğrudan parmakla kaydırılır; şerit kenarlarda yumuşak geçer.
 */
export function ScrollRow({ children, itemClassName = "" }: ScrollRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -el.clientWidth * 0.8 : el.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <div className="group/row relative">
      <div
        ref={rowRef}
        className="no-scrollbar -mx-1 flex snap-x gap-4 overflow-x-auto px-1 py-2"
      >
        {Children.map(children, (child, index) => (
          <div key={index} className={`shrink-0 snap-start ${itemClassName}`}>
            {child}
          </div>
        ))}
      </div>
      <ArrowButton direction="left" onClick={() => scroll("left")} />
      <ArrowButton direction="right" onClick={() => scroll("right")} />
    </div>
  );
}
