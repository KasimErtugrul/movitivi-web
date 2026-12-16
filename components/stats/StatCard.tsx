import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value?: ReactNode;
  hint?: string;
  children?: ReactNode;
  delayMs?: number;
}

/** Grafik ve özet kartları için ortak çerçeve. */
export function StatCard({ title, value, hint, children, delayMs = 0 }: StatCardProps) {
  return (
    <div
      className="animate-fade-up rounded-2xl border border-white/10 bg-white/[0.03] p-5"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="text-xs font-bold tracking-widest text-zinc-500 uppercase">{title}</div>
      {value !== undefined && (
        <div className="mt-1.5 text-2xl font-black text-white tabular-nums">{value}</div>
      )}
      {hint && <div className="mt-1 text-[11px] text-zinc-500">{hint}</div>}
      {children && <div className={value !== undefined || hint ? "mt-4" : "mt-3"}>{children}</div>}
    </div>
  );
}
