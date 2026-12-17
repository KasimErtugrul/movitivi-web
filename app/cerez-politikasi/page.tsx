import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata("Çerez Politikası");

const sections = [
  {
    heading: "Zorunlu Çerezler",
    body: "Oturum çerezleri (Supabase Auth) — giriş yapabilmek için gereklidir.",
  },
  {
    heading: "Analitik Çerezler",
    body: "Yalnızca onayınızla etkinleşir; onay bandından 'Tümünü Kabul Et' seçmedikçe analitik betik yüklenmez.",
  },
  {
    heading: "Tercih Değiştirme",
    body: "Alt bilgideki 'Çerez Tercihleri' bağlantısından dilediğiniz zaman değiştirebilirsiniz.",
  }
];

export default function Page() {
  return (
    <LegalPage
      title="Çerez Politikası"
      slug="cerez-politikasi"
      intro="Oturum yönetimi için zorunlu çerezler ile isteğe bağlı analiz çerezlerini burada açıklıyoruz."
      sections={sections}
    />
  );
}
