import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata("Kullanım Koşulları");

const sections = [
  {
    heading: "Hesap",
    body: "Tek kullanıcı adı, doğru bilgi, hesap güvenliğinden kullanıcı sorumludur.",
  },
  {
    heading: "Topluluk Kuralları",
    body: "Spam, hakaret, kişisel veri paylaşımı ve telif ihlali yasaktır; ihlaller moderasyonla gizlenir.",
  },
  {
    heading: "İçerik Verileri",
    body: "Film/dizi verileri TMDB'den; izleme seçenekleri JustWatch'tan sağlanır.",
  },
  {
    heading: "Hesabın Silinmesi",
    body: "Ayarlar'dan dilediğiniz zaman kalıcı olarak silebilirsiniz.",
  }
];

export default function Page() {
  return (
    <LegalPage
      title="Kullanım Koşulları"
      slug="kullanim-kosullari"
      intro="Siteyi kullanımınızın koşulları; hesap, içerik ve topluluk kuralları."
      sections={sections}
    />
  );
}
