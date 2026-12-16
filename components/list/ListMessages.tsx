// "Tümünü gör" sayfasının yükleme / hata / liste sonu bildirimleri.

/** Yükleme / hata / liste sonu bildirimleri. */
export function ListMessages({
  loading,
  error,
  hasMore,
  hasItems,
  onRetry,
}: {
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  hasItems: boolean;
  onRetry: () => void;
}) {
  if (error !== null) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">
        <span className="text-rose-300">{error}</span>
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/60 hover:text-amber-300"
        >
          Yeniden dene
        </button>
      </div>
    );
  }
  if (loading) {
    return (
      <p className="py-2 text-center text-sm text-zinc-500">
        Daha fazla içerik yükleniyor…
      </p>
    );
  }
  if (!hasMore) {
    return (
      <p className="py-2 text-center text-xs text-zinc-500">
        {hasItems ? "Listenin sonuna ulaşıldı." : "Bu listede gösterilecek içerik bulunamadı."}
      </p>
    );
  }
  return null;
}
