import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata("KVKK Aydınlatma Metni");

const sections = [
  {
    heading: "Veri Sorumlusu",
    body: "İşleten bilgisi bu bölümde yer alacaktır (ad/unvan, adres, e-posta).",
  },
  {
    heading: "İşlenen Kişisel Veriler",
    body: "Hesap bilgileri (kullanıcı adı, e-posta), etkileşim verileri (yorumlar, tavsiyeler, beğeni/izleme işaretleri), onay kayıtları ve teknik çerez verileri.",
  },
  {
    heading: "İşleme Amaçları ve Hukuki Sebepler",
    body: "Hizmet sunumu, hesap yönetimi, topluluk moderasyonu, izinli pazarlama iletişimi, yasal yükümlülükler.",
  },
  {
    heading: "Aktarım",
    body: "Hosting ve veritabanı sağlayıcıları (ör. Vercel, Supabase) ile sınırlı olarak aktarılır.",
  },
  {
    heading: "Haklarınız",
    body: "KVKK m.11 kapsamındaki haklarınız; Ayarlar sayfasından verilerinizi indirebilir ve hesabınızı silebilirsiniz.",
  }
];

export default function Page() {
  return (
    <LegalPage
      title="KVKK Aydınlatma Metni"
      slug="kvkk-aydinlatma"
      intro="MoviTivi, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu aydınlatma yükümlülüğünü bu metinle yerine getirir."
      sections={sections}
    />
  );
}
