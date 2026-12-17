"use client";

import { useCallback, useEffect, useActionState } from "react";
import { useRouter } from "next/navigation";
import { updatePasswordAction, type AuthResult } from "@/app/actions/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const initial: AuthResult = { ok: false };

export default function ResetPasswordPage() {
  const router = useRouter();
  const wrapped = useCallback((prev: AuthResult, fd: FormData) => updatePasswordAction(fd), []);
  const [state, action, pending] = useActionState(wrapped, initial);

  // Şifre sıfırlama bağlantısı oturum açılmış olarak döner; oturum yoksa girişe yönlendir.
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.replace("/giris");
    });
  }, [router]);

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#070709] px-4 py-12 text-zinc-100">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-black">Yeni Şifre</h1>
          <p className="text-sm text-zinc-400">Yeni şifren en az 8 karakter olmalı.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md">
          <form action={action} className="space-y-4">
            <input
              name="password"
              type="password"
              required
              minLength={8}
              placeholder="Yeni şifre"
              aria-label="Yeni şifre"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
            />
            {state.ok && (
              <p className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 text-sm text-emerald-200">
                Şifren güncellendi. Artık yeni şifrenle giriş yapabilirsin.
              </p>
            )}
            {state.message && !state.ok && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-2.5 text-sm text-rose-200">
                {state.message}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-extrabold text-zinc-950 disabled:opacity-50"
            >
              {pending ? "Güncelleniyor…" : "Şifreyi Güncelle"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
