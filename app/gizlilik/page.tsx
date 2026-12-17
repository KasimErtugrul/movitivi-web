import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata("Gizlilik Politikası");

const sections = [
  {
    heading: "Topladığımız Veriler",
    body: "Kullanıcı adı, e-posta, isteğe bağlı görünen ad/avatar, yorum ve tavsiye içerikleri, onay kayıtları.",
  },
  {
    heading: "Göstermediğimiz Veriler",
    body: "E-posta adresi herkese açık hiçbir yerde gösterilmez; URL'lerde yalnızca kullanıcı adı kullanılır.",
  },
  {
    heading: "Varsayılan Gizlilik",
    body: "İzleme/beğeni etkinliğiniz varsayılan olarak gizlidir; Ayarlar'dan bilinçli olarak açabilirsiniz.",
  },
  {
    heading: "Çocukların Gizliliği",
    body: "Hizmet 18 yaş altına yönelik değildir.",
  }
];

export default function Page() {
  return (
    <LegalPage
      title="Gizlilik Politikası"
      slug="gizlilik"
      intro="Hangi verileri nasıl topladığımızı ve koruduğumuzu burada açıklıyoruz."
      sections={sections}
    />
  );
}
