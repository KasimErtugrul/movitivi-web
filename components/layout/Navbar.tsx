"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { UserMenu } from "@/components/auth/UserMenu";

const NAV_LINKS = [
  {
    href: "/",
    label: "Ana Sayfa",
    match: (url: string) => url === "/",
  },
  {
    href: "/?sekme=movie",
    label: "Filmler",
    match: (url: string) => url === "/?sekme=movie",
  },
  {
    href: "/?sekme=tv",
    label: "Diziler",
    match: (url: string) => url === "/?sekme=tv",
  },
  {
    href: "/modlar",
    label: "Modlar",
    match: (url: string) => url.startsWith("/mod"),
  },
  {
    href: "/search",
    label: "Ara",
    match: (url: string) => url === "/search" || url.startsWith("/search?q="),
  },
];

export function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarInner />
    </Suspense>
  );
}

function NavbarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const currentUrl = searchParams.size
    ? `${pathname}?${searchParams.toString()}`
    : pathname;

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    setMenuOpen(false);
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  function linkIsActive(match: (url: string) => boolean) {
    return match(currentUrl);
  }

  const linkClass = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-medium transition ${
      active
        ? "bg-amber-400 text-zinc-950"
        : "text-zinc-300 hover:bg-white/10 hover:text-amber-300"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070709]/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 text-lg font-black tracking-tight"
          onClick={() => setMenuOpen(false)}
        >
          <span className="text-amber-400">Movi</span>
          <span className="text-white">Tivi</span>
        </Link>

        <div className="ml-4 hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={linkClass(linkIsActive(link.match))}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <form
          onSubmit={submitSearch}
          className="ml-auto hidden w-64 items-center gap-2 md:flex"
          role="search"
        >
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Film, dizi, oyuncu ara…"
            aria-label="Arama"
            className="w-full rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-amber-400 px-3 py-1.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
          >
            Ara
          </button>
        </form>

        <UserMenu />

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label="Menüyü aç/kapat"
          className="ml-auto rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-zinc-200 md:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-white/10 bg-[#070709]/95 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={linkClass(linkIsActive(link.match))}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <form onSubmit={submitSearch} className="mt-3 flex gap-2" role="search">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Film, dizi, oyuncu ara…"
              aria-label="Arama"
              className="w-full rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-amber-400 px-3 py-1.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
            >
              Ara
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
