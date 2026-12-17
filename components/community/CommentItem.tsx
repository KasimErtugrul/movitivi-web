import Link from "next/link";
import { displayNameOf, relativeTimeTr } from "@/lib/community/format";
import type { CommentRow } from "@/types/supabase";

/** Tek yorum görselleştirmesi (duvar + detay ortak). HTML kaçışı React'e bırakılır. */
export function CommentItem({
  comment,
  children,
}: {
  comment: CommentRow;
  /** Sağda konumlanan aksiyonlar (beğeni/şikayet/sil) — istemci bileşeniyle verilir. */
  children?: React.ReactNode;
}) {
  const author = displayNameOf(comment.username, comment.display_name);
  const rank = comment.author_rank;
  const when = relativeTimeTr(comment.created_at);
  const href = comment.username ? `/profil/${comment.username}` : null;

  return (
    <article className={`rounded-2xl border border-white/10 bg-white/[0.03] p-4 ${comment.is_hidden ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {href ? (
          <Link href={href} className="font-bold text-zinc-100 transition hover:text-amber-300">
            {author}
          </Link>
        ) : (
          <span className="font-bold text-zinc-400">{author}</span>
        )}
        {comment.author_is_admin && (
          <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
            Admin
          </span>
        )}
        {rank && (
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
            {rank}
          </span>
        )}
        {comment.is_pinned && (
          <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-bold text-sky-300">
            📌 Sabit
          </span>
        )}
        {comment.is_hidden && (
          <span className="rounded-full bg-rose-400/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
            gizlendi
          </span>
        )}
        {when && <span className="text-xs text-zinc-500">{when}</span>}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-zinc-200">{comment.body}</p>
      {children && <div className="mt-2.5 flex items-center gap-3 text-xs text-zinc-400">{children}</div>}
    </article>
  );
}
