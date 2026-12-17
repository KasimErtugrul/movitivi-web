"use client";

import { useCallback, useActionState } from "react";
import { requestPasswordResetAction, type AuthResult } from "@/app/actions/auth";

const initial: AuthResult = { ok: false };

export default function ForgotPasswordPage() {
  const wrapped = useCallback((prev: AuthResult, fd: FormData) => requestPasswordResetAction(fd), []);
  const [state, action, pending] = useActionState(wrapped, initial);

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#070709] px-4 py-12 text-zinc-100">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-black">Şifremi Unuttum</h1>
          <p className="text-sm text-zinc-400">
            E-postanı gir; sıfırlama bağlantısını oraya gönderelim.
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md">
          {state.ok ? (
            <p className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
              Eğer bu e-posta ile bir hesap varsa, sıfırlama bağlantısı gönderildi.
              Kutunu kontrol et.
            </p>
          ) : (
            <form action={action} className="space-y-4">
              <input
                name="email"
                type="email"
                required
                placeholder="ornek@eposta.com"
                aria-label="E-posta"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
              />
              {state.message && (
                <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-2.5 text-sm text-rose-200">
                  {state.message}
                </p>
              )}
              <button
                type="submit"
                disabled={pending}
                className="w-full cursor-pointer rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-extrabold text-zinc-950 disabled:opacity-50"
              >
                {pending ? "Gönderiliyor…" : "Sıfırlama Bağlantısı Gönder"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
