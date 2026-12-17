 
"use client";

// Üst menü oturum durumu: browser client ile canlı dinlenir (sayfayı dinamikleştirmez).
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOutAction } from "@/app/actions/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { safeAvatarUrl } from "@/lib/community/format";
import { SUPABASE_READY } from "@/lib/supabase/public";

interface SessionInfo {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  isAdmin: boolean;
}

export function UserMenu() {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    const load = async () => {
      if (!SUPABASE_READY) {
        setSession(null);
        setLoading(false);
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setSession(null);
        setLoading(false);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("username, display_name, avatar_url, role")
        .eq("id", user.id)
        .maybeSingle();
      setSession({
        username: profile?.username ?? "uye",
        displayName: profile?.display_name ?? null,
        avatarUrl: profile?.avatar_url ?? null,
        isAdmin: profile?.role === "admin",
      });
      setLoading(false);
    };

    void load();
    const { data } = supabase.auth.onAuthStateChange(() => {
      // Callback içinde doğrudan Supabase çağrısı kilitlenmeye yol açabilir.
      setTimeout(() => void load(), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  if (loading) return <div className="h-9 w-9 animate-pulse rounded-full bg-white/5" />;

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/giris"
          className="rounded-full px-3 py-1.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10 hover:text-amber-300"
        >
          Giriş
        </Link>
        <Link
          href="/kayit"
          className="rounded-full bg-amber-400 px-3.5 py-1.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-300"
        >
          Üye Ol
        </Link>
      </div>
    );
  }

  const avatar = safeAvatarUrl(session.avatarUrl);
  const letter = (session.displayName || session.username).charAt(0).toLocaleUpperCase("tr-TR");

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Kullanıcı menüsü"
        className="flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-amber-400/40 bg-amber-400/15 text-sm font-black text-amber-300 transition hover:border-amber-400"
      >
        {avatar ? (
          <Image src={avatar} alt="" width={36} height={36} className="h-9 w-9 object-cover" unoptimized />
        ) : (
          letter
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-white/10 bg-[#101014] py-1.5 shadow-2xl">
          <div className="px-4 py-2">
            <p className="truncate text-sm font-bold text-white">
              {session.displayName || session.username}
            </p>
            <p className="truncate text-xs text-zinc-500">@{session.username}</p>
          </div>
          <div className="my-1 border-t border-white/10" />
          {[
            { href: `/profil/${session.username}`, label: "Profilim" },
            { href: "/tavsiyelerim", label: "Tavsiyelerim" },
            { href: "/ayarlar", label: "Ayarlar" },
            ...(session.isAdmin ? [{ href: "/admin", label: "Admin Paneli" }] : []),
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm text-zinc-200 transition hover:bg-white/5 hover:text-amber-300"
            >
              {item.label}
            </Link>
          ))}
          <div className="my-1 border-t border-white/10" />
          <form
            action={async () => {
              await signOutAction();
              window.location.assign("/");
            }}
          >
            <button
              type="submit"
              className="w-full cursor-pointer px-4 py-2 text-left text-sm text-rose-300 transition hover:bg-white/5"
            >
              Çıkış Yap
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
