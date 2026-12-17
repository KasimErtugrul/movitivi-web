"use client";

import Link from "next/link";
import { COOKIE_CONSENT_EVENT } from "@/components/consent/CookieBanner";

const LEGAL_LINKS = [
  { href: "/kvkk-aydinlatma", label: "KVKK Aydınlatma Metni" },
  { href: "/gizlilik", label: "Gizlilik Politikası" },
  { href: "/cerez-politikasi", label: "Çerez Politikası" },
  { href: "/kullanim-kosullari", label: "Kullanım Koşulları" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#070709]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-400">
          {LEGAL_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="transition hover:text-amber-300">
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT))}
            className="cursor-pointer transition hover:text-amber-300"
          >
            Çerez Tercihleri
          </button>
        </div>
        <p className="mt-5 text-center text-xs leading-relaxed text-zinc-500">
          Veri kaynağı:{" "}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-amber-300"
          >
            TMDB
          </a>{" "}
          — Bu site TMDB API hizmetini kullanır ancak TMDB tarafından onaylanmamıştır veya
          sertifikalanmamıştır. İzleme seçenekleri{" "}
          <a
            href="https://www.justwatch.com"
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-amber-300"
          >
            JustWatch
          </a>{" "}
          tarafından sağlanır.
        </p>
      </div>
    </footer>
  );
}
