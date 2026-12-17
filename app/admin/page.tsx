import { AdminPanel } from "@/components/admin/AdminPanel";
import { isAdmin } from "@/lib/supabase/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Admin" };

// GÜVENLİK: rol kontrolü sunucuda; admin olmayan 404 görür.
export default async function AdminPage() {
  const admin = await isAdmin();
  if (!admin) notFound();

  return (
    <main className="min-h-screen bg-[#070709] px-4 py-10 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-amber-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Yönetim
          </div>
          <h1 className="text-3xl font-black text-white sm:text-4xl">Admin Paneli</h1>
        </div>
        <AdminPanel />
      </div>
    </main>
  );
}
