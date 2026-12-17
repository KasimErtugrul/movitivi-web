import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ConsentGate } from "@/components/consent/ConsentGate";
import { CookieBanner, OptionalScripts } from "@/components/consent/CookieBanner";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // metadataBase olmadan Open Graph görselleri ve canonical'lar göreli kalır.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MoviTivi — Film ve Dizi Rehberi",
    // Sayfa başlıkları otomatik "%s | MoviTivi" biçimini alır.
    template: "%s | MoviTivi",
  },
  description:
    "Filmler, diziler ve oyuncular için Türkçe rehber: puanlar, fragmanlar, kadrolar ve Türkiye'deki izleme platformları.",
  openGraph: {
    siteName: "MoviTivi",
    locale: "tr_TR",
    type: "website",
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        {children}
        <Footer />
        <ConsentGate />
        <CookieBanner />
        <OptionalScripts />
      </body>
    </html>
  );
}
