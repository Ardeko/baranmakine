import type { L10n } from "@/i18n/config";
import { site } from "./site";

/**
 * KVKK Aydınlatma Metni — genel bir şablondur.
 * Yayına almadan önce firmanın hukuk danışmanı tarafından gözden geçirilmelidir.
 */
export const privacyUpdated = "2026-11-24";

const addr = `${site.address.street} ${site.address.building}, ${site.address.district} / ${site.address.city}`;

export const privacy: L10n<{ heading: string; body: string[] }[]> = {
  tr: [
    {
      heading: "Veri sorumlusu",
      body: [
        `6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında veri sorumlusu ${site.legalName}'dir (${addr}; e-posta: ${site.email}).`,
      ],
    },
    {
      heading: "İşlenen kişisel veriler",
      body: [
        "İletişim formu, e-posta, telefon veya WhatsApp üzerinden bize ulaştığınızda paylaştığınız ad-soyad, firma, telefon numarası, e-posta adresi ve mesaj içeriği işlenir.",
      ],
    },
    {
      heading: "İşleme amaçları ve hukuki sebepler",
      body: [
        "Kişisel verileriniz; talep ve sorularınıza yanıt vermek, teklif hazırlamak ve sizinle iletişim kurmak amaçlarıyla, KVKK m.5/2-c (bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması) ve m.5/2-f (meşru menfaat) hukuki sebeplerine ve gerektiğinde açık rızanıza dayanılarak işlenir.",
      ],
    },
    {
      heading: "Aktarım",
      body: [
        "Kişisel verileriniz üçüncü kişilere satılmaz. Yalnızca yasal yükümlülükler kapsamında yetkili kamu kurumlarına ve e-posta/barındırma hizmeti aldığımız tedarikçilere, hizmetin gerektirdiği ölçüde aktarılabilir.",
      ],
    },
    {
      heading: "Saklama süresi",
      body: ["Verileriniz, talebinizin sonuçlanması ve ilgili mevzuatta öngörülen süreler boyunca saklanır; sürenin sonunda silinir, yok edilir veya anonim hâle getirilir."],
    },
    {
      heading: "Çerezler ve üçüncü taraf hizmetler",
      body: [
        "Bu web sitesi reklam veya izleme çerezi kullanmaz. Yazı tipleri sitemizin kendi sunucusundan yüklenir. Harita yalnızca siz \"Haritayı yükle\" düğmesine bastığınızda Google Haritalar'dan yüklenir; bu durumda Google'ın gizlilik koşulları geçerlidir.",
      ],
    },
    {
      heading: "Haklarınız",
      body: [
        "KVKK m.11 uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, işleme amacını öğrenme, aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini, şartları oluştuğunda silinmesini isteme ve zarara uğramanız hâlinde giderilmesini talep etme haklarına sahipsiniz.",
        `Başvurularınızı ${site.email} adresine e-posta ile veya ${addr} adresine yazılı olarak iletebilirsiniz.`,
      ],
    },
  ],
  en: [
    {
      heading: "Data controller",
      body: [
        `Under Turkish Personal Data Protection Law No. 6698 ("KVKK"), the data controller is ${site.legalName} (${addr}; email: ${site.email}).`,
      ],
    },
    {
      heading: "Data we process",
      body: [
        "When you contact us via the contact form, email, phone or WhatsApp, we process the name, company, phone number, email address and message content you share with us.",
      ],
    },
    {
      heading: "Purposes and legal grounds",
      body: [
        "We process your data to respond to your requests and questions, prepare quotes and communicate with you, based on KVKK Art. 5/2-c (necessary for entering into or performing a contract), Art. 5/2-f (legitimate interest) and, where required, your explicit consent.",
      ],
    },
    {
      heading: "Transfers",
      body: [
        "We never sell your personal data. It may be shared only with competent public authorities where legally required, and with our email/hosting providers to the extent necessary to provide the service.",
      ],
    },
    {
      heading: "Retention",
      body: ["We keep your data for as long as needed to handle your request and for the periods required by law; it is then deleted, destroyed or anonymised."],
    },
    {
      heading: "Cookies and third-party services",
      body: [
        "This website does not use advertising or tracking cookies. Fonts are served from our own server. The map loads from Google Maps only when you press \"Load map\"; Google's privacy terms then apply.",
      ],
    },
    {
      heading: "Your rights",
      body: [
        "Under KVKK Art. 11 you may learn whether your data is processed, request information, learn the purpose of processing and the third parties it is shared with, request correction of incomplete or inaccurate data, request deletion where conditions are met, and claim compensation for damages.",
        `Send your requests by email to ${site.email} or in writing to ${addr}.`,
      ],
    },
  ],
};
